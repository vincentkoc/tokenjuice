import { describe, expect, it } from "vitest";

import { matchesRule, resolveRuleMatch } from "../../src/core/classify.js";
import { validateRule } from "../../src/core/validate-rules.js";
import type { CompiledRule, JsonRule, ToolExecutionInput } from "../../src/types.js";

function buildRule(commandIncludes: string[]): JsonRule {
  return {
    id: "test/rule",
    family: "test",
    match: {
      toolNames: ["exec"],
      commandIncludes,
    },
  };
}

function buildAnyRule(commandIncludesAny: string[]): JsonRule {
  return {
    id: "test/any-rule",
    family: "test",
    match: {
      toolNames: ["exec"],
      commandIncludesAny,
    },
  };
}

function compileForTest(rule: JsonRule, source: CompiledRule["source"] = "project"): CompiledRule {
  return {
    rule,
    source,
    path: `test:${rule.id}`,
    compiled: {
      skipPatterns: [],
      keepPatterns: [],
      counters: [],
      outputMatches: [],
    },
  };
}

describe("matchesRule commandIncludes", () => {
  it("matches terminal token patterns even when they end the command", () => {
    const rule = buildRule([" && git diff"]);
    const input: ToolExecutionInput = {
      toolName: "exec",
      command: "git status && git diff",
    };

    expect(matchesRule(rule, input)).toBe(true);
  });

  it("does not match partial tokens", () => {
    const rule = buildRule([" && git diff"]);
    const input: ToolExecutionInput = {
      toolName: "exec",
      command: "git status && git diffx",
    };

    expect(matchesRule(rule, input)).toBe(false);
  });

  it("applies the same boundary protection to commandIncludesAny", () => {
    const rule = buildAnyRule(["git diff"]);
    const input: ToolExecutionInput = {
      toolName: "exec",
      command: "git status && git diffx",
    };

    expect(matchesRule(rule, input)).toBe(false);
  });
});

describe("argvPrefixes", () => {
  const check: JsonRule = {
    id: "test/check",
    family: "lint-results",
    match: { toolNames: ["exec"], argvPrefixes: [["ruff", "check"], ["uv", "run", "ruff", "check"]] },
  };

  it.each([
    ["ruff check", true],
    ["/tools/ruff check src", true],
    ["uv run ruff check src", true],
    ["uv run check ruff", false],
    ["uv run other ruff check", false],
    ["ruff format check", false],
    ["ruff check-all", false],
    ["echo ruff check", false],
    ["ruff", false],
  ] as const)("checks the effective command in %s", (command, expected) => {
    const result = resolveRuleMatch({ toolName: "exec", command }, [check]);
    expect(Boolean(result)).toBe(expected);
  });

  it("applies tool and literal argument constraints to explicit argv", () => {
    const argv = ["/tools/ruff", "check", "src"];
    expect(matchesRule(check, { toolName: "exec", argv })).toBe(true);
    expect(matchesRule(check, { toolName: "read", argv })).toBe(false);
    expect(matchesRule(check, { toolName: "exec", argv: ["uv", "run", "/tools/ruff", "check"] })).toBe(false);
  });

  it("favors the longest matching prefix regardless of unused alternatives", () => {
    const broad = { ...check, id: "test/any", match: { ...check.match, argvPrefixes: [
      ["ruff"], ["ruff", "format", "other"], ["unused", "extra", "parts", "here"],
    ] } };
    const input = { toolName: "exec", command: "cd src && ruff check ." };
    expect(resolveRuleMatch(input, [broad, check])?.rule.id).toBe(check.id);
    expect(resolveRuleMatch(input, [check, { ...broad, priority: 1 }])?.rule.id).toBe(broad.id);
  });

  it("rejects missing, empty, malformed or NUL-containing prefix parts", () => {
    expect(validateRule(check).ok).toBe(true);
    for (const argvPrefixes of [[], [[]], null, ["ruff"], [["ruff", ""]], [["ruff", 1]], [["a\0b"]]]) {
      const result = validateRule({ ...check, match: { argvPrefixes } });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.errors.join("\n")).toContain("match.argvPrefixes");
    }
  });
});

describe("resolveRuleMatch candidate selection", () => {
  it("keeps project commandIncludes rules that target wrapper command text", () => {
    const wrapperRule = compileForTest(buildRule(["bash -lc"]));
    const match = resolveRuleMatch({
      toolName: "exec",
      command: "bash -lc 'echo hi'",
      combinedText: "hi\n",
      exitCode: 0,
    }, [wrapperRule]);

    expect(match?.rule.rule.id).toBe("test/rule");
    expect(match?.candidate.source).toBe("original");
  });
});
