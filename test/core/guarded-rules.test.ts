import { describe, expect, it } from "vitest";

import { loadBuiltinFixtures } from "../../src/core/fixtures.js";
import { reduceExecutionWithRules } from "../../src/core/reduce.js";
import { loadBuiltinRules } from "../../src/core/rules.js";

function compactableExample(fixtures: Awaited<ReturnType<typeof loadBuiltinFixtures>>, id: string) {
  return fixtures.find(({ fixture }) =>
    fixture.ruleId === id && fixture.input.exitCode === 0 && fixture.expect.excludes?.length,
  )?.fixture;
}

describe("built-in rules that require successful runs", () => {
  it("preserves warnings mixed into a successful Bun build", async () => {
    const rules = await loadBuiltinRules();
    const sample = compactableExample(await loadBuiltinFixtures(), "build/bun-build");
    if (!sample?.input.combinedText) throw new Error("missing Bun build fixture");
    const combinedText = sample.input.combinedText + "warning: source map unavailable\n";
    const result = await reduceExecutionWithRules({ ...sample.input, combinedText }, rules, {
      maxInlineChars: 80,
      recordStats: false,
    });
    expect(result.classification.matchedReducer).toBe("build/bun-build");
    expect(result.inlineText).toBe(combinedText);
  });

  it("only samples explicit mpremote file listing actions", async () => {
    const rules = await loadBuiltinRules();
    const sample = compactableExample(await loadBuiltinFixtures(), "filesystem/mpremote");
    if (!sample?.input.combinedText) throw new Error("missing mpremote listing fixture");
    const options = { recordStats: false };
    const explicit = await reduceExecutionWithRules({
      ...sample.input,
      command: "mpremote connect auto fs ls",
    }, rules, options);
    expect(explicit.inlineText).toContain("21 entries");

    const shortcut = await reduceExecutionWithRules({
      ...sample.input,
      command: "mpremote show-saved-listing",
    }, rules, options);
    expect(shortcut.classification.matchedReducer).not.toBe("filesystem/mpremote");
  });

  it("samples Ollama's list alias and preserves diagnostics mixed into the model table", async () => {
    const rules = await loadBuiltinRules();
    const sample = compactableExample(await loadBuiltinFixtures(), "ai/ollama-list");
    if (!sample?.input.combinedText) throw new Error("missing Ollama list fixture");
    const { input } = sample;
    const options = { recordStats: false };
    const result = await reduceExecutionWithRules({ ...input, command: "ollama ls" }, rules, options);
    expect(result.inlineText).toContain("16 models");
    expect(result.inlineText).not.toContain("example-model-07");

    const combinedText = input.combinedText + "Warning: model inventory may be incomplete\n";
    const warned = await reduceExecutionWithRules({ ...input, combinedText }, rules, options);
    expect(warned.inlineText).toBe(combinedText);
  });

  it.each(["-f {{.ImportPath}}", "-f={{.ImportPath}}", "--f={{.ImportPath}}"])(
    "preserves formatted Go output that looks like an inventory (%s)",
    async (format) => {
      const rules = await loadBuiltinRules();
      const combinedText = Array.from({ length: 60 }, (_, index) => "example.org/tool/pkg" + index).join("\r\n") + "\r\n";
      const input = { toolName: "exec", command: "go list " + format + " ./...", combinedText, exitCode: 0 };
      const result = await reduceExecutionWithRules(input, rules, { maxInlineChars: 80, recordStats: false });
      expect(result.classification.matchedReducer).toBe("build/go-list");
      expect(result.inlineText).toBe(combinedText);
      expect(result.stats.ratio).toBe(1);
    },
  );

  it.each([
    ["node --test example.test.mjs", "\u001b[32m✔ example (1ms)\u001b[39m\r\n".repeat(30)],
    ["node --test-reporter=dot example.test.mjs", "....................\n".repeat(5)],
    ["node example.test.mjs", "TAP version 13\n" + "ok 1 - example\r\n".repeat(30) + "1..30\n"],
  ])("preserves Node test output before the inline limit (%s)", async (command, combinedText) => {
    const rules = await loadBuiltinRules();
    const input = { toolName: "exec", command, combinedText, exitCode: 0 };
    const result = await reduceExecutionWithRules(input, rules, { maxInlineChars: 80, recordStats: false });
    expect(result.classification.matchedReducer).toBe("task/node");
    expect(result.inlineText).toBe(combinedText);
    expect(result.stats.ratio).toBe(1);
  });

  it("preserves each PrusaSlicer export path for a multi-model run", async () => {
    const rules = await loadBuiltinRules();
    const sample = compactableExample(await loadBuiltinFixtures(), "build/prusa-slicer");
    const sampleText = sample?.input.combinedText;
    if (!sample || !sampleText) throw new Error("missing PrusaSlicer export fixture");
    const combinedText = Array.from({ length: 8 }, (_, index) =>
      sampleText.replaceAll("bracket.gcode", "bracket-" + index + ".gcode"),
    ).join("");
    const result = await reduceExecutionWithRules({
      ...sample.input,
      combinedText,
    }, rules, { maxInlineChars: 80, recordStats: false });
    expect(result.inlineText).toBe(combinedText);
  });

  it("returns whole lines or the original result for built-in overflow filters", async () => {
    const rules = await loadBuiltinRules();
    const fixtures = await loadBuiltinFixtures();
    for (const { rule } of rules.filter(({ rule }) => rule.filters?.keepOnOverflow)) {
      const sample = compactableExample(fixtures, rule.id);
      if (!sample?.input.combinedText) throw new Error(`missing compactable example for ${rule.id}`);
      const tiny = await reduceExecutionWithRules(sample.input, rules, { maxInlineChars: 4, recordStats: false });
      expect(tiny.inlineText).toBe(sample.input.combinedText);
      expect(tiny.compaction?.authoritative).toBe(false);
      for (const maxInlineChars of [80, 256, 768]) {
        const bounded = await reduceExecutionWithRules(sample.input, rules, { maxInlineChars, recordStats: false });
        expect(bounded.compaction?.kinds.filter((kind) => kind.endsWith("truncation") || kind.endsWith("clip"))).toEqual([]);
      }
    }
  });

  it("preserves incomplete, failed and explicitly unfiltered output before the inline limit", async () => {
    const rules = await loadBuiltinRules();
    const fixtures = await loadBuiltinFixtures();
    const guarded = rules.filter(({ rule }) => rule.passthrough?.unlessSuccessful);
    expect(guarded.length).toBeGreaterThan(0);
    for (const { rule } of guarded) {
      const sample = compactableExample(fixtures, rule.id);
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
