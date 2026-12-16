import { describe, expect, it } from "vitest";

import { loadBuiltinFixtures } from "../../src/core/fixtures.js";
import { reduceExecutionWithRules } from "../../src/core/reduce.js";
import { loadBuiltinRules } from "../../src/core/rules.js";

describe("built-in rules that require successful runs", () => {
  it("preserves incomplete, failed and explicitly unfiltered output before the inline limit", async () => {
    const rules = await loadBuiltinRules();
    const fixtures = await loadBuiltinFixtures();
    const guarded = rules.filter(({ rule }) => rule.passthrough?.unlessSuccessful);
    expect(guarded.length).toBeGreaterThan(0);
    for (const { rule } of guarded) {
      const sample = fixtures.find(({ fixture }) =>
        fixture.ruleId === rule.id && fixture.input.exitCode === 0 && fixture.expect.excludes?.length,
      )?.fixture;
      if (!sample?.input.command || !sample.input.combinedText) throw new Error(`missing compactable example for ${rule.id}`);
      const { exitCode, ...input } = sample.input;
      const combinedText = sample.input.combinedText.replace(/\r?\n/gu, "\r\n");
      const base = { ...input, combinedText };
      const options = { maxInlineChars: 4, recordStats: false };
      for (const example of [
        base,
        { ...base, exitCode: 1 },
        { ...base, exitCode, partial: true },
        { ...base, exitCode, metadata: { tokenjuiceCaptureTruncated: true } },
        ...(rule.passthrough?.flags ?? []).map((flag) => ({ ...base, exitCode, command: `${input.command} ${flag}` })),
      ]) {
        const result = await reduceExecutionWithRules(example, rules, options);
        expect(result.classification.matchedReducer).toBe(rule.id);
        expect(result.inlineText).toBe(combinedText);
        expect(result.stats.ratio).toBe(1);
      }
      const raw = await reduceExecutionWithRules(sample.input, rules, { ...options, raw: true });
      expect(raw.inlineText).toBe(sample.input.combinedText);
      const full = await reduceExecutionWithRules(sample.input, rules, { ...options, noOmit: true });
      const omitted = (sample.expect.excludes ?? []).filter((detail) => sample.input.combinedText?.includes(detail));
      for (const detail of omitted) expect(full.inlineText).toContain(detail);
    }
  });
});
