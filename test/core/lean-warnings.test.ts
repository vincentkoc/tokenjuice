import { describe, expect, it } from "vitest";

import { groupLeanWarnings } from "../../src/core/lean-warnings.js";
import { reduceExecutionWithRules } from "../../src/core/reduce.js";
import { loadBuiltinRules } from "../../src/core/rules.js";

function warning(file: string, line: number): [string, string] {
  return [
    `${file}:${line}:12: warning: Variable name \`x${line}\` is not explicitly referenced.`,
    `  [apply] _x${line}`,
  ];
}

describe("Lean unused variables", () => {
  it("keeps the location and rename of every warning when absolute paths would clip them", async () => {
    const rules = await loadBuiltinRules();
    const file = "/workspace/packages/example/Mathlib/Algebra/Examples/Warnings.lean";
    const positions = Array.from({ length: 12 }, (_, i) => i + 1);
    const combinedText = positions.flatMap((line) => warning(file, line)).join("\n");
    const input = { command: "lake lean Warnings.lean", toolName: "exec", exitCode: 0, combinedText };
    const result = await reduceExecutionWithRules(input, rules, { recordStats: false });
    expect(result.inlineText.split("\n")).toEqual([
      `${file}: unused variables`,
      ...positions.map((line) => `${line}:12: \`x${line}\` -> _x${line}`),
    ]);
    expect(result.compaction.kinds).toContain("rule-output-replacement");
    const wide = await reduceExecutionWithRules(input, rules, { maxInlineChars: 4000, recordStats: false });
    expect(wide.inlineText).toBe(combinedText);
    const full = await reduceExecutionWithRules(input, rules, { noOmit: true, recordStats: false });
    expect(full.inlineText).toContain(combinedText);
  });

  it("keeps the original report when even the grouped list would lose a rename", async () => {
    const rules = await loadBuiltinRules();
    const combinedText = Array.from({ length: 80 }, (_, i) => warning("Many.lean", i + 1)).flat().join("\n") + "\n";
    const input = { command: "lean Many.lean", toolName: "exec", exitCode: 0, combinedText };
    for (const maxInlineChars of [0, 80, 1200]) {
      const result = await reduceExecutionWithRules(input, rules, { recordStats: false, maxInlineChars });
      expect(result.inlineText).toBe(combinedText);
      expect(result.compaction.kinds).toEqual([]);
      expect(result.stats.ratio).toBe(1);
      expect(result.previewText).toBeUndefined();
    }
  });

  it("does not guess which warning a suggestion belongs to", () => {
    const first = warning("A.lean", 1);
    const second = warning("A.lean", 2);
    expect(groupLeanWarnings([...first, ...warning("B.lean", 2)])).toBeUndefined();
    expect(groupLeanWarnings([...first, second[0]])).toBeUndefined();
    expect(groupLeanWarnings([first[0], second[0], first[1], second[1]])).toBeUndefined();
  });
});
