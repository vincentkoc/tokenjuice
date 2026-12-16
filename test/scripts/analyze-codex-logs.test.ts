import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { describe, expect, it, onTestFinished } from "vitest";

const execFileAsync = promisify(execFile);
const scriptPath = fileURLToPath(new URL("../../scripts/analyze-codex-logs.mjs", import.meta.url));

async function createHome(): Promise<string> {
  const home = await mkdtemp(join(tmpdir(), "tokenjuice-hook-analysis-"));
  onTestFinished(() => rm(home, { recursive: true, force: true }));
  return home;
}

async function analyze(home: string, ...flags: string[]) {
  const args = [scriptPath, "--codex-home", home, "--format", "json", ...flags];
  const { stdout } = await execFileAsync(process.execPath, args);
  return JSON.parse(stdout);
}

describe("analyze-codex-logs", () => {
  it("uses only emitted rewrites for net character savings and skips unmeasured sizes", async () => {
    const home = await createHome();
    await mkdir(join(home, "sessions"));
    const events = [
      { command: "git status", rewrote: false, rawChars: 900, reducedChars: 90, skipped: "low-savings-compaction" },
      { command: "git diff", rewrote: true, rawChars: 100, reducedChars: 50 },
      { command: "npm test", rewrote: true, rawChars: 500, reducedChars: 600 },
      { command: "git log", rewrote: true, rawChars: 400, captureTruncated: true, reducedChars: 10 },
      { command: "git log", rewrote: true, rawChars: 400 },
      { command: "git log", rewrote: false, rawChars: "invalid" },
    ];
    await writeFile(join(home, "tokenjuice-hook.history.jsonl"), events.map((event) => JSON.stringify(event)).join("\n"));
    const { hookHistory } = await analyze(home);
    expect(hookHistory).toMatchObject({
      source: "legacy", partial: false,
      entries: 6, rewrote: 4, unmeasured: 3, rawChars: 1500, reducedChars: 1550, savedChars: -50,
      commandHeads: [{ head: "git", savedChars: 50 }, { head: "npm", savedChars: -100 }],
      noGainExamples: [{ savedChars: -100 }],
    });
  });

  it("reads current segments instead of mixing in legacy entries or opening sessions", async () => {
    const home = await createHome();
    await writeFile(join(home, "sessions"), "must not be opened");
    const directory = join(home, "tokenjuice-hook.history-v1");
    await mkdir(directory);
    const event = { commandFamily: "git", rewrote: true, rawChars: 500, reducedChars: 500, matchedReducer: "git/status" };
    await writeFile(join(directory, "events-2026-01-02-01.jsonl"), JSON.stringify(event) + "\n");
    await writeFile(join(directory, "events-2026-01-01-00.jsonl"), JSON.stringify({ ...event, rewrote: false }));
    await writeFile(join(directory, "unrelated.jsonl"), JSON.stringify(event));
    await writeFile(join(home, "tokenjuice-hook.history.jsonl"), JSON.stringify({ ...event, command: "git legacy" }));

    const report = await analyze(home, "--hooks-only");
    expect(report.sessions).toBeNull();
    expect(report.hookHistory).toMatchObject({
      source: "segments", partial: false, entries: 2, rewrote: 1,
      commandHeads: [{ head: "git", count: 2 }], weakReducers: [{ command: "git" }],
    });
  });

  it("flags damaged and oversized segments and ignores unexpected command fields", async () => {
    const home = await createHome();
    const directory = join(home, "tokenjuice-hook.history-v1");
    await mkdir(directory);
    const event = { commandFamily: "invalid family", command: "git example-argument", rewrote: true, rawChars: 1, reducedChars: 1 };
    await writeFile(join(directory, "events-2026-01-01-00.jsonl"), JSON.stringify(event) + "\nnull\n{");
    await writeFile(join(directory, "events-2026-01-01-01.jsonl"), " ".repeat(1024 * 1024 + 1));

    const { hookHistory } = await analyze(home, "--hooks-only");
    expect(hookHistory).toMatchObject({
      source: "segments", partial: true, entries: 1, commandHeads: [{ head: "<unknown>" }],
    });
    expect(JSON.stringify(hookHistory)).not.toContain("example-argument");
    const { stdout } = await execFileAsync(process.execPath, [scriptPath, "--codex-home", home, "--hooks-only"]);
    expect(stdout).toContain("hook history: 1 entry (segments, partial)");
    expect(stdout).not.toContain("session files");
  });

  it("distinguishes absent logs from incomplete legacy history and omits legacy arguments", async () => {
    const home = await createHome();
    expect((await analyze(home, "--hooks-only")).hookHistory).toMatchObject({ source: "none", entries: 0, partial: false });
    const path = join(home, "tokenjuice-hook.history.jsonl");
    const event = { command: "git example-argument", rewrote: true, rawChars: 1, reducedChars: 2 };
    await writeFile(path, JSON.stringify(event) + "\n{");
    const { hookHistory } = await analyze(home, "--hooks-only");
    expect(hookHistory).toMatchObject({ source: "legacy", partial: true, noGainExamples: [{ command: "git" }] });
    expect(JSON.stringify(hookHistory)).not.toContain("example-argument");
    await writeFile(path, " ".repeat(2 * 1024 * 1024 + 1));
    expect((await analyze(home, "--hooks-only")).hookHistory).toMatchObject({ source: "legacy", partial: true, entries: 0 });
  });

  it("prints help without reading Codex logs", async () => {
    const { stdout, stderr } = await execFileAsync(process.execPath, [scriptPath, "--help"]);

    expect(stderr).toBe("");
    expect(stdout).toContain("Usage: node scripts/analyze-codex-logs.mjs [options]");
    expect(stdout).toContain("--codex-home <path>");
    expect(stdout).toContain("--format <text|json>");
  });
});
