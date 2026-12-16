import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { getArtifact, listArtifactMetadata, listArtifacts, runWrappedCommand } from "../../src/index.js";
import { WRAP_AUTHORITATIVE_FOOTER, WRAP_RECOVERY_HINT } from "../../src/core/compaction-metadata.js";
import { countTextChars, stripAnsi } from "../../src/core/text.js";

const tempDirs: string[] = [];

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "tokenjuice-wrap-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("runWrappedCommand", () => {
  it.skipIf(process.platform === "win32")("keeps exact captured output when a signal closes the child without an exit code", async () => {
    const storeDir = await createTempDir();
    const chatter = Array.from({ length: 80 }, (_, index) => "long non-diagnostic build progress " + index + "\n").join("");
    const output = chatter + "fatal error: middle compiler failure\n" + chatter;
    const script = "process.stdout.write(" + JSON.stringify(output) + ", () => process.kill(process.pid, 'SIGTERM'))";
    const wrapped = await runWrappedCommand([process.execPath, "-e", script], {
      includeCompactionNotice: true, store: true, recordStats: true, storeDir,
    });
    expect(wrapped.exitCode).toBe(1);
    expect(wrapped.result.inlineText === output).toBe(true);
    expect(wrapped).toHaveProperty("signal", "SIGTERM");
    expect(wrapped.result.stats.ratio).toBe(1);
    expect((await getArtifact(wrapped.result.rawRef!.id, storeDir))?.metadata).not.toHaveProperty("exitCode");
    expect((await listArtifactMetadata(storeDir))[0]?.metadata).not.toHaveProperty("exitCode");
  });

  it("exposes an incomplete capture in results and persisted metadata", async () => {
    const storeDir = await createTempDir();
    const output = Array.from({ length: 500 }, (_, index) => `line ${index} ${"x".repeat(100)}`).join("\n");
    const wrapped = await runWrappedCommand([
      process.execPath, "-e", `process.stdout.write(${JSON.stringify(output)})`,
    ], { includeCompactionNotice: true, store: true, storeDir, maxCaptureBytes: 10_000 });
    expect(wrapped.result.captureTruncated).toBe(true);
    expect(wrapped.result.inlineText).toContain("Capture limit reached");
    const artifact = await getArtifact(wrapped.result.rawRef!.id, storeDir);
    expect(artifact?.metadata.captureTruncated).toBe(true);
  });

  it("keeps the original when the complete notice costs more than the omitted lines", async () => {
    // Sized so the summary alone omits lines, but the summary plus notice is not smaller.
    const output = Array.from({ length: 27 }, (_, index) => `line ${index}`).join("\n") + "\n";
    const command = [process.execPath, "-e", `process.stdout.write(${JSON.stringify(output)})`];
    const summaryOnly = await runWrappedCommand(command, { recordStats: false });
    expect(summaryOnly.result.inlineText).toContain("lines omitted");
    const wrapped = await runWrappedCommand(command, { includeCompactionNotice: true, recordStats: false });

    expect(wrapped.result.inlineText).toBe(output);
    expect(wrapped.result.stats.ratio).toBe(1);
    expect(wrapped.result.compaction?.authoritative).toBe(false);
  });

  it("records the complete emitted notice and recovery command in both storage paths", async () => {
    const storeDir = await createTempDir();
    const output = Array.from({ length: 60 }, (_, index) => `line ${index} ${"x".repeat(100)}`).join("\n") + "\n";
    const wrapped = await runWrappedCommand([
      process.execPath, "-e", `process.stdout.write(${JSON.stringify(output)})`,
    ], { includeCompactionNotice: true, store: true, recordStats: true, storeDir });

    expect(wrapped.result.inlineText).toContain(WRAP_AUTHORITATIVE_FOOTER);
    expect(wrapped.result.inlineText).toContain(WRAP_RECOVERY_HINT);
    expect(wrapped.result.inlineText).toContain(`tokenjuice cat ${wrapped.result.rawRef!.id}`);
    expect(wrapped.result.inlineText.endsWith("\n")).toBe(true);
    const emittedChars = countTextChars(wrapped.result.inlineText);
    expect(wrapped.result.stats.reducedChars).toBe(emittedChars);
    const artifact = await getArtifact(wrapped.result.rawRef!.id, storeDir);
    expect(artifact?.metadata.reducedChars).toBe(emittedChars);
    const metadata = await listArtifactMetadata(storeDir);
    expect(metadata).toHaveLength(1);
    expect(metadata[0]?.metadata.reducedChars).toBe(emittedChars);
  });

  it("counts tee output as well as the emitted summary", async () => {
    const output = Array.from({ length: 60 }, (_, index) => `line ${index} ${"x".repeat(100)}`).join("\n") + "\n";
    const write = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    try {
      const wrapped = await runWrappedCommand([
        process.execPath, "-e", `process.stdout.write(${JSON.stringify(output)})`,
      ], { includeCompactionNotice: true, tee: true, recordStats: false });
      expect(wrapped.result.stats.reducedChars).toBe(countTextChars(output) + countTextChars(wrapped.result.inlineText));
      expect(wrapped.result.stats.ratio).toBeGreaterThan(1);
    } finally {
      write.mockRestore();
    }
  });

  it.each([false, true])("counts tee output beyond the capture limit (keepFailures=%s)", async (keepFailures) => {
    const output = "x".repeat(10_000);
    const write = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    try {
      const wrapped = await runWrappedCommand([
        process.execPath, "-e", `process.stdout.write(${JSON.stringify(output)}); process.exit(1)`,
      ], { includeCompactionNotice: true, tee: true, keepFailures, maxCaptureBytes: 128, recordStats: false });
      const previewChars = keepFailures ? 0 : countTextChars(wrapped.result.inlineText);
      expect(wrapped.result.stats.reducedChars).toBe(output.length + previewChars);
    } finally {
      write.mockRestore();
    }
  });

  it("keeps unchanged stderr bytes and statistics when a machine-readable Git command fails", async () => {
    const storeDir = await createTempDir();
    const wrapped = await runWrappedCommand([
      "git", "-C", join(storeDir, "missing"), "ls-files", "-z",
    ], { includeCompactionNotice: true, storeDir, recordStats: true });
    expect(wrapped.exitCode).not.toBe(0);
    expect(wrapped.stdout).toBe("");
    expect(wrapped.stderr.length).toBeGreaterThan(0);
    expect(wrapped.result.inlineText).toBe(wrapped.stderr);
    expect(wrapped.result.stats.ratio).toBe(1);
    const [entry] = await listArtifactMetadata(storeDir);
    expect(entry?.metadata.reducedChars).toBe(countTextChars(stripAnsi(wrapped.stderr)));
  });

  it("preserves an unterminated stderr message when it needs no reduction", async () => {
    const wrapped = await runWrappedCommand([
      process.execPath, "-e", "process.stderr.write('status')",
    ], { includeCompactionNotice: true, recordStats: false });
    expect(wrapped.result.inlineText).toBe("status");
    expect(wrapped.result.stats.ratio).toBe(1);
  });

  it("measures both separately emitted failure streams when the combined capture is capped", async () => {
    const wrapped = await runWrappedCommand([
      process.execPath, "-e", "process.stdout.write('x'.repeat(2000)); process.stderr.write('y'.repeat(2000)); process.exit(1)",
    ], { includeCompactionNotice: true, keepFailures: true, maxCaptureBytes: 128, recordStats: false });
    expect(wrapped.result.stats.reducedChars).toBe(countTextChars(wrapped.stdout) + countTextChars(wrapped.stderr));
  });

  it("keeps long failure output intact when failure passthrough is requested", async () => {
    const stdout = Array.from({ length: 80 }, (_, index) => `failure-${index}`).join("\n") + "\n";
    const wrapped = await runWrappedCommand([process.execPath, "-e", `process.stdout.write(${JSON.stringify(stdout)}); process.stderr.write('failure-stderr\\n'); process.exit(7);`], { keepFailures: true, recordStats: false });
    expect(wrapped.exitCode).toBe(7);
    expect(wrapped.stdout).toBe(stdout);
    expect(wrapped.stderr).toBe("failure-stderr\n");
    expect(wrapped.result.stats.ratio).toBe(1);
    expect(wrapped.result.inlineText).toContain(stdout);
    expect(wrapped.result.inlineText).not.toContain("omitted");
  });

  it("preserves the child exit code and produces a compact result", async () => {
    const wrapped = await runWrappedCommand([
      process.execPath,
      "-e",
      "const fs = require('node:fs'); fs.writeSync(1, 'hello\\n'); fs.writeSync(2, 'warning: noisy\\n'); process.exit(3);",
    ]);

    expect(wrapped.exitCode).toBe(3);
    expect(wrapped.result.inlineText).toContain("exit 3");
    expect(wrapped.stderr).toContain("warning: noisy");
  });

  it("does not persist raw output unless storage is explicitly enabled", async () => {
    const storeDir = await createTempDir();

    await runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, 'secret token value\\n');",
    ], {
      storeDir,
    });

    const refs = await listArtifacts(storeDir);
    expect(refs).toEqual([]);
  });

  it("caps captured output to avoid unbounded memory growth", async () => {
    const wrapped = await runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, 'a'.repeat(2000));",
    ], {
      maxCaptureBytes: 128,
    });

    expect(wrapped.stdout.length).toBeLessThan(300);
    expect(wrapped.stdout).toContain("[tokenjuice: output truncated]");
    expect(wrapped.result.inlineText).toContain("[tokenjuice: output truncated]");
  });

  it("records capture truncation state in stored metadata", async () => {
    const storeDir = await createTempDir();

    await runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, 'a'.repeat(2000));",
    ], {
      maxCaptureBytes: 128,
      store: true,
      recordStats: true,
      storeDir,
    });

    const metadata = await listArtifactMetadata(storeDir);
    expect(metadata).toHaveLength(1);
    expect(metadata[0]?.metadata.captureTruncated).toBe(true);
  });

  it("supports a raw bypass for wrapped commands", async () => {
    const wrapped = await runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, 'usage: cmd\\n\\nflag\\n');",
    ], {
      raw: true,
      maxInlineChars: 4,
    });

    expect(wrapped.result.inlineText).toBe("usage: cmd\n\nflag\n");
    expect(wrapped.result.stats.ratio).toBe(1);
  });

  it("preserves raw output when optional stats cannot be written", async () => {
    const tempDir = await createTempDir();
    const blockedStoreDir = join(tempDir, "artifact-dir-is-a-file");
    await writeFile(blockedStoreDir, "not a directory", "utf8");

    const wrapped = await runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, 'raw marker\\n'); process.exit(7);",
    ], {
      raw: true,
      recordStats: true,
      storeDir: blockedStoreDir,
    });

    expect(wrapped.exitCode).toBe(7);
    expect(wrapped.stdout).toBe("raw marker\n");
    expect(wrapped.result.inlineText).toBe("raw marker\n");
    expect(wrapped.result.stats.ratio).toBe(1);
  });

  it("keeps explicit artifact storage failures strict", async () => {
    const tempDir = await createTempDir();
    const blockedStoreDir = join(tempDir, "artifact-dir-is-a-file");
    await writeFile(blockedStoreDir, "not a directory", "utf8");

    await expect(runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, 'raw marker\\n');",
    ], {
      raw: true,
      store: true,
      storeDir: blockedStoreDir,
    })).rejects.toThrow(/EEXIST|ENOTDIR/u);
  });

  it("records the requested source for wrapper stats", async () => {
    const storeDir = await createTempDir();

    await runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, 'source tagged output\\n');",
    ], {
      source: "cursor",
      recordStats: true,
      storeDir,
    });

    const metadata = await listArtifactMetadata(storeDir);
    expect(metadata).toHaveLength(1);
    expect(metadata[0]?.metadata.source).toBe("cursor");
  });

  it("does not flag lossless rewrites as authoritative compaction", async () => {
    const wrapped = await runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, 'Deleted branch fix/cd-prefixed-raw-bypass-main (was 76b6858).\\n');",
    ]);

    expect(wrapped.result.inlineText).toBe("Deleted branch fix/cd-prefixed-raw-bypass-main (was 76b6858).");
    expect(wrapped.result.compaction?.authoritative).toBe(false);
    expect(wrapped.result.inlineText).not.toContain(WRAP_AUTHORITATIVE_FOOTER);
  });

  it("does not keep authoritative compaction when passthrough beats a lossy summary", async () => {
    const wrapped = await runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, Array.from({ length: 13 }, (_, index) => `v${index}`).join('\\n') + '\\n');",
    ]);

    expect(wrapped.result.inlineText).toBe(Array.from({ length: 13 }, (_, index) => `v${index}`).join("\n"));
    expect(wrapped.result.compaction?.authoritative).toBe(false);
    expect(wrapped.result.inlineText).not.toContain(WRAP_AUTHORITATIVE_FOOTER);
  });

  it("flags omitted summaries as authoritative compaction", async () => {
    const wrapped = await runWrappedCommand([
      process.execPath,
      "-e",
      "require('node:fs').writeSync(1, Array.from({ length: 40 }, (_, index) => `line ${index} ${'x'.repeat(80)}`).join('\\n'));",
    ]);

    expect(wrapped.result.inlineText).toContain("omitted");
    expect(wrapped.result.compaction?.authoritative).toBe(true);
  });

  it("propagates noOmit through wrap without adding lossy omission markers", async () => {
    const commandLines = Array.from({ length: 30 }, (_, index) => `echo step-${index}`);
    const outputLines = [
      "Run bash ./ci.sh",
      ...commandLines.map((command) => `  ${command}`),
      "Error: Process completed with exit code 1.",
    ];
    const wrapped = await runWrappedCommand([
      "bash",
      "-lc",
      `printf '%s\\n' ${outputLines.map((line) => JSON.stringify(line)).join(" ")}; exit 1`,
    ], {
      noOmit: true,
      maxInlineChars: 20_000,
    });

    expect(wrapped.exitCode).toBe(1);
    expect(wrapped.result.inlineText).toContain("- echo step-0");
    expect(wrapped.result.inlineText).toContain("- echo step-29");
    expect(wrapped.result.inlineText).not.toContain("commands omitted");
    expect(wrapped.result.compaction?.authoritative).toBe(false);
    expect(wrapped.result.inlineText).not.toContain(WRAP_AUTHORITATIVE_FOOTER);
  });
});
