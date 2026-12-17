import { describe, expect, it } from "vitest";

import { reduceExecution } from "../../src/index.js";

const issue = { number: 42, title: "Test output", state: "OPEN", description: "details ".repeat(100) };
const error = { error: "could not load all items" };
const branch = { name: "main", commit: { sha: "a".repeat(40), commit: { message: "first commit ".repeat(80) } } };

describe("GitHub CLI structured results", () => {
  it.each([
    ["mixed list", JSON.stringify([issue, error])],
    ["partial API error", JSON.stringify({ ...issue, errors: [{ message: error.error }] })],
    ["primitive row", JSON.stringify([issue, "not available"])],
    ["unrecognized row", JSON.stringify([issue, { message: "no matching run" }])],
    ["branch", JSON.stringify(branch, null, 2)],
    ["repeated array rows", '[1,2]\n[1,2]'],
    ["primitive JSON Lines", 'true\ntrue\nnull\nnull'],
    ["quoted rows", '"missing"\n"missing"'],
    ["mixed JSON Lines", [issue, error, issue].map(entry => JSON.stringify(entry)).join("\r\n")],
    ["truncated JSON Lines", JSON.stringify(issue) + '\n{"number":'],
    ["job error", JSON.stringify({ ...issue, jobs: [{ name: "build" }, error] })],
    ["missing check", JSON.stringify({ ...issue, statusCheckRollup: [{ name: "build", status: "COMPLETED" }, null] })],
    ["nested review error", JSON.stringify({ ...issue, reviews: { nodes: [error] } })],
  ])("preserves the complete %s instead of reporting a partial success", async (_, text) => {
    const combinedText = text + "\r\n";
    const result = await reduceExecution({
      toolName: "exec", command: "ghx --no-cache api repos/example/project/branches/main", combinedText, exitCode: 0,
    }, { maxInlineChars: 180 });
    expect(result.classification.matchedReducer).toBe("cloud/gh");
    expect(result.inlineText).toBe(combinedText);
    expect(result.stats.ratio).toBe(1);
  });

  it.each([{ partial: true }, { metadata: { tokenjuiceCaptureTruncated: true } }])("keeps an incomplete capture with %j", async flags => {
    const combinedText = JSON.stringify([issue]) + "\n";
    const result = await reduceExecution({
      toolName: "exec", command: "gh pr list --json number,title", combinedText, exitCode: 0, ...flags,
    }, { maxInlineChars: 180 });
    expect(result.inlineText).toBe(combinedText);
  });

  it("keeps the cardinality of repeated JSON Lines when all records are recognized", async () => {
    const combinedText = [issue, issue, { ...issue, number: 43 }].map(entry => JSON.stringify(entry)).join("\n");
    const result = await reduceExecution({ toolName: "exec", command: "gh issue list --json number,title", combinedText, exitCode: 0 });
    expect(result.inlineText.match(/#42 Test output/gu)).toHaveLength(2);
    expect(result.inlineText).toContain("#43 Test output");
    expect(result.inlineText.length).toBeLessThan(combinedText.length);
  });
});
