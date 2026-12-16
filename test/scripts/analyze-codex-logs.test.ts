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
      entries: 6, rewrote: 4, unmeasured: 3, rawChars: 1500, reducedChars: 1550, savedChars: -50,
      commandHeads: [{ head: "git", savedChars: 50 }, { head: "npm", savedChars: -100 }],
      noGainExamples: [{ savedChars: -100 }],
    });
  });

  it("prints help without reading Codex logs", async () => {
    const { stdout, stderr } = await execFileAsync(process.execPath, [scriptPath, "--help"]);

    expect(stderr).toBe("");
    expect(stdout).toContain("Usage: node scripts/analyze-codex-logs.mjs [options]");
    expect(stdout).toContain("--codex-home <path>");
    expect(stdout).toContain("--format <text|json>");
  });
});
