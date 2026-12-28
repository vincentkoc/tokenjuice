import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { reduceExecutionWithRules } from "../../src/core/reduce.js";

import {
  clearFixtureCache,
  clearRuleCache,
  loadBuiltinFixtures,
  loadBuiltinRules,
  loadRules,
  verifyBuiltinFixtures,
  verifyBuiltinRules,
  verifyRules,
} from "../../src/index.js";

const tempDirs: string[] = [];

function summarizeFailures(
  results: Array<{ id: string; errors: string[] }>,
): string {
  return results
    .filter((result) => result.errors.length > 0)
    .map((result) => `${result.id}: ${result.errors.join(" | ")}`)
    .join("\n");
}

afterEach(async () => {
  clearFixtureCache();
  clearRuleCache();
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "tokenjuice-rules-"));
  tempDirs.push(dir);
  return dir;
}

describe("rules", () => {
  it("loads builtin rules successfully", async () => {
    const rules = await loadBuiltinRules();
    expect(rules.map((rule) => rule.rule.id)).toEqual([
      "ai/ollama-list",
      "archive/tar",
      "archive/unzip",
      "archive/zip",
      "build/arduino-boards",
      "build/arduino-compile",
      "build/bun-build",
      "build/cargo",
      "build/cargo-tree",
      "build/cmake",
      "build/deno-check",
      "build/dotnet",
      "build/esbuild",
      "build/go-build",
      "build/go-list",
      "build/gradle",
      "build/maven",
      "build/msbuild",
      "build/openscad",
      "build/pnpm-build",
      "build/prusa-slicer",
      "build/swift-build",
      "build/tsc",
      "build/tsdown",
      "build/vite",
      "build/webpack",
      "build/xcodebuild",
      "build/yosys-synth",
      "cloud/aws",
      "cloud/az",
      "cloud/flyctl",
      "cloud/gcloud",
      "cloud/gh",
      "cloud/vercel",
      "database/mongosh",
      "database/mysql",
      "database/psql",
      "database/redis-cli",
      "database/sqlite3",
      "devops/docker-build",
      "devops/docker-compose",
      "devops/docker-images",
      "devops/docker-logs",
      "devops/docker-ps",
      "devops/helm",
      "devops/kubectl-describe",
      "devops/kubectl-get",
      "devops/kubectl-logs",
      "devops/pulumi",
      "devops/terraform",
      "devops/terragrunt",
      "filesystem/eza",
      "filesystem/fd",
      "filesystem/find",
      "filesystem/git-lfs-ls-files",
      "filesystem/git-ls-files",
      "filesystem/ls",
      "filesystem/mpremote",
      "filesystem/rg-files",
      "filesystem/tokei",
      "filesystem/tree",
      "formal/apalache",
      "formal/lake-build",
      "formal/lake-lint",
      "formal/lake-test",
      "formal/lean",
      "formal/leanchecker",
      "formal/pluscal",
      "formal/quint-check",
      "formal/quint-run",
      "formal/quint-test",
      "formal/sany",
      "formal/tlapm",
      "formal/tlc",
      "generic/help",
      "git/branch",
      "git/diff",
      "git/diff-name-only",
      "git/diff-stat",
      "git/log-oneline",
      "git/remote-v",
      "git/show",
      "git/stash-list",
      "git/status",
      "git/worktree-list",
      "install/bun-install",
      "install/npm-ci",
      "install/npm-install",
      "install/pnpm-install",
      "install/yarn-install",
      "lint/biome",
      "lint/eslint",
      "lint/golangci-lint",
      "lint/knip",
      "lint/mypy",
      "lint/oxfmt",
      "lint/oxlint",
      "lint/prettier-check",
      "lint/pyright",
      "lint/ruff",
      "lint/ty",
      "media/ffmpeg",
      "media/mediainfo",
      "network/curl",
      "network/dig",
      "network/nslookup",
      "network/ping",
      "network/ssh",
      "network/traceroute",
      "network/wget",
      "observability/free",
      "observability/htop",
      "observability/iostat",
      "observability/top",
      "observability/vmstat",
      "openclaw/sessions-history",
      "package/apt-install",
      "package/apt-upgrade",
      "package/brew-install",
      "package/brew-upgrade",
      "package/composer",
      "package/dnf-install",
      "package/fnm",
      "package/npm-ls",
      "package/uv-tree",
      "package/yum-install",
      "search/git-grep",
      "search/grep",
      "search/rg",
      "service/journalctl",
      "service/launchctl",
      "service/lsof",
      "service/netstat",
      "service/pm2",
      "service/service",
      "service/ss",
      "service/systemctl-status",
      "system/df",
      "system/du",
      "system/file",
      "system/ps",
      "task/env",
      "task/just",
      "task/make",
      "task/mise",
      "task/node",
      "task/php",
      "task/python",
      "task/ruby",
      "task/uv",
      "tests/bun-test",
      "tests/cargo-nextest-list",
      "tests/cargo-test",
      "tests/deno-test",
      "tests/go-test",
      "tests/jest",
      "tests/mocha",
      "tests/npm-test",
      "tests/playwright",
      "tests/pnpm-test",
      "tests/pytest",
      "tests/rspec",
      "tests/swift-test",
      "tests/vitest",
      "tests/yarn-test",
      "text/wc",
      "transfer/rsync",
      "transfer/scp",
      "generic/fallback",
    ]);
  });

  it("verifies builtin rules cleanly", async () => {
    const results = await verifyBuiltinRules();
    const failed = results.filter((result) => !result.ok);
    if (failed.length > 0) {
      throw new Error(summarizeFailures(failed));
    }
    expect(failed).toEqual([]);
  });

  it("keeps builtin fixture inventory aligned with builtin rules", async () => {
    const fixtures = await loadBuiltinFixtures();
    const rules = await loadBuiltinRules();
    const fixtureRuleIds = new Set(fixtures.map(({ fixture }) => fixture.ruleId));
    const fixtureIds = fixtures.map(({ fixture }) => fixture.id);
    const fixtureReducerIds = fixtures.map(({ fixture }) => fixture.expect.matchedReducer);
    const builtinRuleIds = rules.map((rule) => rule.rule.id);

    expect(new Set(fixtureIds).size).toBe(fixtureIds.length);
    expect(fixtureReducerIds).not.toContain(undefined);
    expect(
      fixtures.filter(({ fixture }) => fixture.expect.matchedReducer !== fixture.ruleId).map(({ fixture }) => fixture.id),
    ).toEqual([]);
    expect(
      builtinRuleIds.filter((id) => !fixtureRuleIds.has(id)),
    ).toEqual([]);
    expect(
      [...fixtureRuleIds].filter((id) => !builtinRuleIds.includes(id)),
    ).toEqual([]);
  });

  it("verifies builtin fixtures cleanly", async () => {
    const results = await verifyBuiltinFixtures();
    const failed = results.filter((result) => !result.ok);
    if (failed.length > 0) {
      throw new Error(summarizeFailures(failed));
    }
    expect(failed).toEqual([]);
  });

  it("leaves flagged, unsuccessful, partial and diagnostic results byte-for-byte intact", async () => {
    const dir = await createTempDir();
    const rule = {
      id: "test/check",
      family: "check",
      match: { argv0: ["checker"] },
      passthrough: { unlessSuccessful: true, unlessOutputMatches: "^ok$", flags: ["--format"], outputPatterns: ["^Error:"] },
      filters: { skipPatterns: ["^progress"] },
    };
    await writeFile(join(dir, "check.json"), JSON.stringify(rule));
    const rules = await loadRules({ includeUser: false, projectRulesDir: dir });
    const output = "progress\r\n".repeat(80) + "ok\r\n";
    const input = { toolName: "exec", command: "checker", exitCode: 0, combinedText: output };
    const options = { maxInlineChars: 40 };
    for (const patch of [
      { combinedText: "progress\r\n".repeat(80) },
      { combinedText: "progress\r\n".repeat(80) + "almost ok\r\n" },
      { command: "checker --format json" },
      { command: "cd src && checker --format=json" },
      { exitCode: 7 },
      { partial: true },
      { metadata: { tokenjuiceCaptureTruncated: true }, combinedText: output + "[tokenjuice: output truncated]\n" },
      { combinedText: output + "\x1b[31mError: failed\x1b[0m\r\n" + output },
    ]) {
      const example = { ...input, ...patch };
      const result = await reduceExecutionWithRules(example, rules, options);
      expect(result.classification.matchedReducer).toBe(rule.id);
      expect(result.inlineText).toBe(example.combinedText);
      expect(result.compaction).toEqual({ authoritative: false, kinds: [] });
      expect(result.stats.ratio).toBe(1);
    }
    const missingStatus = { toolName: "exec", command: "checker", combinedText: output };
    expect((await reduceExecutionWithRules(missingStatus, rules, options)).inlineText).toBe(output);
    const success = { ...input, command: "checker --formatter" };
    expect((await reduceExecutionWithRules(success, rules, options)).inlineText).toBe("ok");
    const colored = { ...input, combinedText: output.replace("ok", "\u001b[32mok\u001b[0m") };
    expect((await reduceExecutionWithRules(colored, rules, options)).inlineText).toBe("\u001b[32mok\u001b[0m");
  });

  it("requires whole recognized lines before filtering a successful log", async () => {
    const dir = await createTempDir();
    await writeFile(join(dir, "check.json"), JSON.stringify({
      id: "test/check",
      family: "check",
      match: { argv0: ["checker"] },
      passthrough: { unlessEveryLineMatches: ["progress \\d+", "ok|done"] },
      transforms: { stripAnsi: true, trimEmptyEdges: true },
      filters: { skipPatterns: ["^progress"] },
    }));
    const rules = await loadRules({ includeUser: false, projectRulesDir: dir });
    const progress = "\x1b[32mprogress 1\x1b[0m  \r\n".repeat(40);
    for (const [middle, expected] of [
      ["", "ok"], ["  ", "ok"], ["ok", "ok\nok"], ["done", "done\nok"],
      ["not done", null], ["ok?", null], ["progress 2: generated files", null],
    ] as const) {
      const combinedText = progress + middle + "\r\n" + progress + "ok\r\n";
      const input = { toolName: "exec", command: "checker", exitCode: 0, combinedText };
      const result = await reduceExecutionWithRules(input, rules, { maxInlineChars: 40 });
      expect(result.inlineText).toBe(expected ?? combinedText);
    }
  });

  it("keeps the job count when Lake setup messages exceed the inline limit", async () => {
    const rules = await loadBuiltinRules();
    const count = "Build completed successfully (4 jobs).";
    const notice = "info: toolchain not updated; already up-to-date";
    const combinedText = [notice, "✔ [3/4] Built Main (503ms)", count, ""].join("\r\n");
    const input = { toolName: "exec", command: "lake build", exitCode: 0, combinedText };
    const compact = await reduceExecutionWithRules(input, rules, { maxInlineChars: count.length });
    expect(compact.inlineText).toBe(count);
    expect(compact.compaction?.kinds).toEqual(["rule-line-filter"]);
    const tooSmall = await reduceExecutionWithRules(input, rules, { maxInlineChars: count.length - 1 });
    expect(tooSmall.inlineText).toBe(combinedText);
    expect(tooSmall.compaction?.kinds).toEqual([]);
    expect(tooSmall.stats.ratio).toBe(1);
    const normal = await reduceExecutionWithRules(input, rules);
    expect(normal.inlineText).toBe(`${notice}\n${count}`);
  });

  it("retains all priority lines before head and tail selection, or the entire result", async () => {
    const dir = await createTempDir();
    await writeFile(join(dir, "check.json"), JSON.stringify({
      id: "test/priority",
      family: "check",
      match: { argv0: ["checker"] },
      filters: { skipPatterns: ["^out: hidden"], keepOnOverflow: ["^ *out:"] },
      summarize: { head: 1, tail: 1 },
    }));
    const rules = await loadRules({ includeUser: false, projectRulesDir: dir });
    const run = (combinedText: string, maxInlineChars: number, exitCode = 0, noOmit = false) =>
      reduceExecutionWithRules({ toolName: "exec", command: "checker", exitCode, combinedText }, rules, { maxInlineChars, noOmit });

    const details = "  out: 👋\nout: b\nout: b";
    const output = "start\nout: hidden\n" + details + "\nend\n";
    expect((await run(output, 500)).inlineText).toBe(details);
    expect((await run(output, [...details].length)).inlineText).toBe(details);
    expect((await run(output, [...details].length - 1)).inlineText).toBe(output);
    expect((await run(output, 500, 1)).inlineText).toContain("exit 1");
    expect((await run(output, 4, 0, true)).inlineText).toContain("out: hidden");
    const noVerdict = "start\r\nno result\r\nend\r\n";
    expect((await run(noVerdict, 8)).inlineText).toBe(noVerdict);
  });

  it("keeps search context when the full result fits the inline limit", async () => {
    const dir = await createTempDir();
    await writeFile(join(dir, "search.json"), JSON.stringify({
      id: "test/search-overflow",
      family: "search",
      match: { argv0: ["search-case"] },
      filters: { keepOnOverflow: ["^hit:"] },
    }));
    const rules = await loadRules({ includeUser: false, projectRulesDir: dir });
    const combinedText = "context\nhit: entry\nfooter";
    const input = { toolName: "exec", command: "search-case", exitCode: 0, combinedText };
    const run = (maxInlineChars: number) =>
      reduceExecutionWithRules(input, rules, { maxInlineChars, recordStats: false });

    expect((await run(combinedText.length)).inlineText).toBe(combinedText);
    expect((await run("hit: entry".length)).inlineText).toBe("hit: entry");
  });

  it("rejects malformed overflow filters", async () => {
    const dir = await createTempDir();
    const invalid = [[], [""], ["["], [1], "verdict", null];
    await Promise.all(invalid.map((keepOnOverflow, index) =>
      writeFile(join(dir, `${index}.json`), JSON.stringify({
        id: `bad/${index}`, family: "test", match: {}, filters: { keepOnOverflow },
      })),
    ));
    const results = await verifyRules({ includeUser: false, projectRulesDir: dir });
    expect(results.filter(({ source, ok }) => source === "project" && !ok)).toHaveLength(invalid.length);
  });

  it("rejects malformed passthrough conditions before use", async () => {
    const dir = await createTempDir();
    const conditions = [null, {}, { flags: [] }, { flags: [""] }, { unlessSuccessful: "yes" },
      { unlessOutputMatches: "" }, { unlessOutputMatches: 1 }, { unlessOutputMatches: "[" },
      { unlessEveryLineMatches: ["ok)|(?:done"] },
      { unlessEveryLineMatches: [] }, { unlessEveryLineMatches: "ok" }, { unlessEveryLineMatches: ["["] },
      { flag: ["--json"] }, { outputPatterns: [7] }, { outputPatterns: ["["] }];
    await Promise.all(conditions.map((passthrough, index) =>
      writeFile(join(dir, `${index}.json`), JSON.stringify({ id: `bad/${index}`, family: "test", match: {}, passthrough })),
    ));
    const results = await verifyRules({ includeUser: false, projectRulesDir: dir });
    const rejected = results.filter(({ source, ok }) => source === "project" && !ok);
    expect(rejected).toHaveLength(conditions.length);
  });

  it("lets a project rule override a builtin by id", async () => {
    const cwd = await createTempDir();
    const rulesDir = join(cwd, ".tokenjuice", "rules", "git");
    await mkdir(rulesDir, { recursive: true });
    await writeFile(
      join(rulesDir, "status.json"),
      JSON.stringify(
        {
          id: "git/status",
          family: "git-status-project",
          match: {
            argv0: ["git"],
            argvIncludes: [["status"]],
          },
          summarize: {
            head: 1,
            tail: 1,
          },
        },
        null,
        2,
      ),
      "utf8",
    );

    const rules = await loadRules({ cwd });
    const gitStatus = rules.find((rule) => rule.rule.id === "git/status");
    expect(gitStatus?.source).toBe("project");
    expect(gitStatus?.rule.family).toBe("git-status-project");
  });

  it("accepts gitSubcommands in project rule matchers", async () => {
    const cwd = await createTempDir();
    const rulesDir = join(cwd, ".tokenjuice", "rules", "git");
    await mkdir(rulesDir, { recursive: true });
    await writeFile(
      join(rulesDir, "ls-files.json"),
      JSON.stringify(
        {
          id: "project/git-ls-files",
          family: "project-git-ls-files",
          match: {
            argv0: ["git"],
            gitSubcommands: ["ls-files"],
          },
          summarize: {
            head: 1,
            tail: 1,
          },
        },
        null,
        2,
      ),
      "utf8",
    );

    const results = await verifyRules({ cwd });
    const projectRule = results.find((result) => result.id === "project/git-ls-files");
    expect(projectRule?.ok).toBe(true);
  });

  it("reports cross-layer shadow warnings in verify", async () => {
    const cwd = await createTempDir();
    const rulesDir = join(cwd, ".tokenjuice", "rules", "git");
    await mkdir(rulesDir, { recursive: true });
    await writeFile(
      join(rulesDir, "status.json"),
      JSON.stringify(
        {
          id: "git/status",
          family: "git-status-project",
          match: {
            argv0: ["git"],
            argvIncludes: [["status"]],
          },
          summarize: {
            head: 1,
            tail: 1,
          },
        },
        null,
        2,
      ),
      "utf8",
    );

    const results = await verifyRules({ cwd });
    const builtin = results.find((result) => result.id === "git/status" && result.source === "builtin");
    const project = results.find((result) => result.id === "git/status" && result.source === "project");

    expect(builtin?.ok).toBe(true);
    expect(project?.ok).toBe(true);
    expect(builtin?.warnings).toContain("shadowed by project:git/status");
    expect(project?.warnings).toContain("shadows builtin:git/status");
  });

  it("reports invalid override rules in verify", async () => {
    const cwd = await createTempDir();
    const rulesDir = join(cwd, ".tokenjuice", "rules");
    await mkdir(rulesDir, { recursive: true });
    await writeFile(
      join(rulesDir, "bad.json"),
      JSON.stringify(
        {
          id: "broken/rule",
          family: "broken",
          match: {},
          counters: [
            {
              name: "bad",
              pattern: "[",
            },
          ],
        },
        null,
        2,
      ),
      "utf8",
    );

    const results = await verifyRules({ cwd });
    const bad = results.find((result) => result.id === "broken/rule");
    expect(bad?.ok).toBe(false);
    expect(bad?.errors.join("\n")).toContain("Invalid regular expression");
  });

  it("rejects override rules with unsafe strings and invalid summarize values", async () => {
    const cwd = await createTempDir();
    const rulesDir = join(cwd, ".tokenjuice", "rules");
    await mkdir(rulesDir, { recursive: true });
    await writeFile(
      join(rulesDir, "unsafe.json"),
      JSON.stringify(
        {
          id: "unsafe\0rule",
          family: "unsafe",
          description: "bad\0description",
          match: {},
          summarize: {
            head: -1,
            tail: 1.5,
          },
        },
        null,
        2,
      ),
      "utf8",
    );

    const results = await verifyRules({ cwd });
    const bad = results.find((result) => result.path.endsWith("unsafe.json"));
    expect(bad?.ok).toBe(false);
    expect(bad?.errors.join("\n")).toContain("must not contain NUL bytes");
    expect(bad?.errors.join("\n")).toContain("non-negative integer");
  });

  it("reports malformed override json files in verify", async () => {
    const cwd = await createTempDir();
    const rulesDir = join(cwd, ".tokenjuice", "rules");
    await mkdir(rulesDir, { recursive: true });
    await writeFile(join(rulesDir, "broken.json"), "{ not-valid", "utf8");

    const results = await verifyRules({ cwd });
    const broken = results.find((result) => result.path.endsWith("broken.json"));
    expect(broken?.ok).toBe(false);
    expect(broken?.errors.join("\n")).toContain("Expected property name");
  });

  it("ignores symlinked override rule files", async () => {
    if (process.platform === "win32") {
      return;
    }

    const cwd = await createTempDir();
    const rulesDir = join(cwd, ".tokenjuice", "rules", "git");
    const externalDir = await createTempDir();
    await mkdir(rulesDir, { recursive: true });
    const externalRulePath = join(externalDir, "status.json");
    await writeFile(
      externalRulePath,
      JSON.stringify(
        {
          id: "git/status",
          family: "symlink-rule",
          match: {
            argv0: ["git"],
          },
        },
        null,
        2,
      ),
      "utf8",
    );
    const { symlink } = await import("node:fs/promises");
    await symlink(externalRulePath, join(rulesDir, "status.json"));

    const rules = await loadRules({ cwd });
    const gitStatus = rules.find((rule) => rule.rule.id === "git/status");

    expect(gitStatus?.source).toBe("builtin");
    expect(gitStatus?.rule.family).not.toBe("symlink-rule");
  });
});
