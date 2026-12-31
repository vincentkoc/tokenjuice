import { existsSync, readFileSync } from "node:fs";
import { mkdir, mkdtemp, readFile, readdir, realpath, rm, stat, symlink, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { countTextChars } from "../../src/core/text.js";
import { parseShellWords } from "../../src/hosts/shared/hook-command.js";
import { doctorCodexHook, installCodexHook, listArtifactMetadata, listArtifacts, runCodexPostToolUseHook, uninstallCodexHook } from "../../src/index.js";

const tempDirs: string[] = [];
const PACKAGE_VERSION = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).version as string;
const originalHome = process.env.HOME;
const originalPath = process.env.PATH;
const originalNoOmission = process.env.TOKENJUICE_NO_OMISSION;
const originalCodexMaxInlineChars = process.env.TOKENJUICE_CODEX_MAX_INLINE_CHARS;
const originalStatsEnabled = process.env.TOKENJUICE_STATS;
const originalCodexStore = process.env.TOKENJUICE_CODEX_STORE;
const originalArtifactDir = process.env.TOKENJUICE_ARTIFACT_DIR;
const originalComSpec = process.env.ComSpec;
const originalPlatform = process.platform;

beforeEach(() => {
  // These assertions describe the default reducer policy, not a caller's opt-out environment.
  delete process.env.TOKENJUICE_NO_OMISSION;
  delete process.env.TOKENJUICE_CODEX_MAX_INLINE_CHARS;
  delete process.env.TOKENJUICE_STATS;
  delete process.env.TOKENJUICE_CODEX_STORE;
});

afterEach(async () => {
  delete process.env.CODEX_HOME;
  process.env.HOME = originalHome;
  process.env.PATH = originalPath;
  Object.defineProperty(process, "platform", { value: originalPlatform });
  if (originalComSpec === undefined) {
    delete process.env.ComSpec;
  } else {
    process.env.ComSpec = originalComSpec;
  }
  if (originalNoOmission === undefined) {
    delete process.env.TOKENJUICE_NO_OMISSION;
  } else {
    process.env.TOKENJUICE_NO_OMISSION = originalNoOmission;
  }
  if (originalCodexMaxInlineChars === undefined) {
    delete process.env.TOKENJUICE_CODEX_MAX_INLINE_CHARS;
  } else {
    process.env.TOKENJUICE_CODEX_MAX_INLINE_CHARS = originalCodexMaxInlineChars;
  }
  if (originalStatsEnabled === undefined) {
    delete process.env.TOKENJUICE_STATS;
  } else {
    process.env.TOKENJUICE_STATS = originalStatsEnabled;
  }
  if (originalCodexStore === undefined) {
    delete process.env.TOKENJUICE_CODEX_STORE;
  } else {
    process.env.TOKENJUICE_CODEX_STORE = originalCodexStore;
  }
  if (originalArtifactDir === undefined) {
    delete process.env.TOKENJUICE_ARTIFACT_DIR;
  } else {
    process.env.TOKENJUICE_ARTIFACT_DIR = originalArtifactDir;
  }
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "tokenjuice-codex-test-"));
  tempDirs.push(dir);
  return dir;
}

async function readHookHistory(home: string): Promise<Array<Record<string, unknown>>> {
  const directory = join(home, "tokenjuice-hook.history-v1");
  const files = (await readdir(directory)).filter((name) => name.endsWith(".jsonl"));
  return (
    await Promise.all(files.map(async (name) =>
      (await readFile(join(directory, name), "utf8"))
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line) as Record<string, unknown>)
    ))
  ).flat();
}

async function captureStdout(run: () => Promise<number>): Promise<{ code: number; output: string }> {
  let output = "";
  const originalWrite = process.stdout.write.bind(process.stdout);
  process.stdout.write = ((chunk: string | Uint8Array) => {
    output += typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8");
    return true;
  }) as typeof process.stdout.write;

  try {
    const code = await run();
    return { code, output };
  } finally {
    process.stdout.write = originalWrite;
  }
}

async function captureStdio(run: () => Promise<number>): Promise<{ code: number; stdout: string; stderr: string }> {
  let stdout = "";
  let stderr = "";
  const originalStdoutWrite = process.stdout.write.bind(process.stdout);
  const originalStderrWrite = process.stderr.write.bind(process.stderr);
  process.stdout.write = ((chunk: string | Uint8Array) => {
    stdout += typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8");
    return true;
  }) as typeof process.stdout.write;
  process.stderr.write = ((chunk: string | Uint8Array) => {
    stderr += typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8");
    return true;
  }) as typeof process.stderr.write;

  try {
    const code = await run();
    return { code, stdout, stderr };
  } finally {
    process.stdout.write = originalStdoutWrite;
    process.stderr.write = originalStderrWrite;
  }
}

function parseCodexReplacementOutput(stdout: string): {
  continue?: boolean;
  stopReason?: string;
} {
  return JSON.parse(stdout) as { continue?: boolean; stopReason?: string };
}

function parseCodexObservation(additionalContext: string | undefined): {
  source: string;
  exitCode: number | null;
  authority: string;
  compactedOutput: string;
  recoveryReference?: string;
} {
  const begin = "<tokenjuice_compacted_tool_observation>\n";
  const end = "\n</tokenjuice_compacted_tool_observation>";
  expect(additionalContext?.startsWith(begin)).toBe(true);
  expect(additionalContext?.endsWith(end)).toBe(true);
  return JSON.parse(additionalContext!.slice(begin.length, -end.length)) as {
    source: string;
    exitCode: number | null;
    authority: string;
    compactedOutput: string;
    recoveryReference?: string;
  };
}

describe("installCodexHook", () => {
  it("registers through the shared codex-hooks renderer when available", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const rendererPath = join(binDir, "codex-hooks");
    const rendererArgsPath = join(home, "renderer-args.json");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/bin/sh\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(
      rendererPath,
      `#!${process.execPath}
const fs = require("node:fs");
const args = process.argv.slice(2);
const value = (name) => args[args.indexOf(name) + 1];
const target = value("--target");
let config = fs.existsSync(target) ? JSON.parse(fs.readFileSync(target, "utf8")) : { hooks: {} };
if (args[0] === "register") {
  const fragment = JSON.parse(fs.readFileSync(value("--fragment"), "utf8"));
  config.hooks.PostToolUse = [...(config.hooks.PostToolUse || []), ...fragment.hooks.PostToolUse];
} else {
  config.hooks.PostToolUse = (config.hooks.PostToolUse || []).filter((group) =>
    !group.hooks.some((hook) => hook.statusMessage === "compacting bash output with tokenjuice")
  );
}
fs.writeFileSync(target, JSON.stringify(config, null, 2) + "\\n");
fs.writeFileSync(${JSON.stringify(rendererArgsPath)}, JSON.stringify(args));
`,
      { encoding: "utf8", mode: 0o755 },
    );

    const installed = await installCodexHook(hooksPath);
    expect(installed.writer).toBe("codex-hooks");
    expect(installed.fragmentId).toBe("tokenjuice.post-tool-use");
    expect(JSON.parse(await readFile(rendererArgsPath, "utf8"))).toEqual(expect.arrayContaining([
      "register",
      "--integration-id",
      "tokenjuice.post-tool-use",
      "--fragment",
      expect.stringContaining(".tokenjuice-hooks-fragment-"),
      "--target",
      hooksPath,
    ]));

    const uninstalled = await uninstallCodexHook(hooksPath);
    expect(uninstalled.writer).toBe("codex-hooks");
    expect(uninstalled.removed).toBe(1);
    expect(JSON.parse(await readFile(rendererArgsPath, "utf8"))).toEqual(expect.arrayContaining([
      "unregister",
      "--integration-id",
      "tokenjuice.post-tool-use",
      "--target",
      hooksPath,
      "--owned-source",
      expect.stringContaining(".tokenjuice-hooks-owned-"),
    ]));
  });

  it("launches a Windows batch renderer through ComSpec", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks with spaces.json");
    const binDir = join(home, "bin with spaces");
    const launcherPath = join(binDir, "tokenjuice.exe");
    const rendererPath = join(binDir, "codex-hooks.cmd");
    const commandPath = join(binDir, "cmd.exe");
    const commandArgsPath = join(home, "cmd-args.json");

    process.env.PATH = binDir;
    process.env.ComSpec = commandPath;
    Object.defineProperty(process, "platform", { value: "win32" });
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "", { mode: 0o755 });
    await writeFile(rendererPath, "@echo off\r\n", { mode: 0o755 });
    await writeFile(
      commandPath,
      `#!${process.execPath}
const fs = require("node:fs");
fs.writeFileSync(${JSON.stringify(commandArgsPath)}, JSON.stringify(process.argv.slice(2)));
`,
      { encoding: "utf8", mode: 0o755 },
    );

    const installed = await installCodexHook(hooksPath, {
      binaryPath: launcherPath,
      featureFlagConfigPath: join(home, "config.toml"),
    });

    expect(installed.writer).toBe("codex-hooks");
    expect(JSON.parse(await readFile(commandArgsPath, "utf8"))).toEqual([
      "/d",
      "/s",
      "/c",
      "call",
      rendererPath,
      "register",
      "--integration-id",
      "tokenjuice.post-tool-use",
      "--target",
      hooksPath,
      "--fragment",
      expect.stringContaining(".tokenjuice-hooks-fragment-"),
    ]);
  });

  it.each([
    ["renderer", "&"],
    ["renderer", "%"],
    ["renderer", "\""],
    ["renderer", "\n"],
    ["hooks", "&"],
    ["hooks", "%"],
    ["hooks", "\""],
    ["hooks", "\n"],
  ] as const)("rejects unsafe Windows batch %s paths containing %j before mutation", async (location, unsafe) => {
    const home = await createTempDir();
    const binDir = join(home, location === "renderer" ? `bin${unsafe}unsafe` : "bin");
    const hooksDir = join(home, location === "hooks" ? `hooks${unsafe}unsafe` : "hooks-target");
    const hooksPath = join(hooksDir, "hooks.json");
    const launcherPath = join(binDir, "tokenjuice.exe");
    const rendererPath = join(binDir, "codex-hooks.cmd");
    const commandPath = join(home, "cmd.exe");
    const commandMarker = join(home, "cmd-called");

    process.env.PATH = binDir;
    process.env.ComSpec = commandPath;
    Object.defineProperty(process, "platform", { value: "win32" });
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "", { mode: 0o755 });
    await writeFile(rendererPath, "@echo off\r\n", { mode: 0o755 });
    await writeFile(
      commandPath,
      `#!${process.execPath}
require("node:fs").writeFileSync(${JSON.stringify(commandMarker)}, "called");
`,
      { encoding: "utf8", mode: 0o755 },
    );

    await expect(installCodexHook(hooksPath, {
      binaryPath: launcherPath,
      featureFlagConfigPath: join(home, "config.toml"),
    })).rejects.toThrow("unsafe Windows batch renderer argument");

    expect(existsSync(commandMarker)).toBe(false);
    expect(existsSync(hooksDir)).toBe(false);
  });

  it.each(["install", "uninstall"] as const)(
    "refuses renderer-backed %s before mutating a mixed Tokenjuice/custom group",
    async (operation) => {
      const home = await createTempDir();
      const hooksPath = join(home, "hooks.json");
      const binDir = join(home, "bin");
      const rendererMarker = join(home, "renderer-called");
      process.env.PATH = binDir;
      await mkdir(binDir, { recursive: true });
      await writeFile(join(binDir, "tokenjuice"), "#!/bin/sh\nexit 0\n", { encoding: "utf8", mode: 0o755 });
      await writeFile(
        join(binDir, "codex-hooks"),
        `#!/bin/sh\nprintf called > ${rendererMarker}\n`,
        { encoding: "utf8", mode: 0o755 },
      );
      const original = `${JSON.stringify({
        hooks: {
          PostToolUse: [{
            matcher: "^Bash$",
            hooks: [
              {
                type: "command",
                command: "tokenjuice codex-post-tool-use",
                statusMessage: "compacting bash output with tokenjuice",
              },
              { type: "command", command: "custom nested hook" },
            ],
          }],
        },
      }, null, 2)}\n`;
      await writeFile(hooksPath, original, "utf8");

      const run = operation === "install"
        ? installCodexHook(hooksPath)
        : uninstallCodexHook(hooksPath);
      await expect(run).rejects.toThrow("mixed Tokenjuice/custom matcher group");
      expect(await readFile(hooksPath, "utf8")).toBe(original);
      expect(existsSync(rendererMarker)).toBe(false);
    },
  );

  it.each(["install", "uninstall"])("preserves the registered Codex fragment and hooks on %s without codex-hooks", async (action) => {
    process.env.PATH = "";
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const fragments = join(home, "hooks.d");
    const fragment = join(fragments, "tokenjuice.post-tool-use.json");
    await installCodexHook(hooksPath);
    const original = await readFile(hooksPath, "utf8");
    await mkdir(fragments);
    await writeFile(fragment, original);

    const result = action === "install" ? installCodexHook(hooksPath, { local: true }) : uninstallCodexHook(hooksPath);
    await expect(result).rejects.toThrow("restore codex-hooks on PATH");
    expect(await readFile(hooksPath, "utf8")).toBe(original);
    expect(await readFile(fragment, "utf8")).toBe(original);
    expect((await readdir(home)).sort()).toEqual(["hooks.d", "hooks.json"]);
  });

  it("allows standalone hook changes alongside an unrelated fragment", async () => {
    process.env.PATH = "";
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const fragment = join(home, "hooks.d", "another-integration.json");
    await mkdir(dirname(fragment));
    await writeFile(fragment, '{"hooks":{}}');

    expect((await installCodexHook(hooksPath)).writer).toBe("standalone");
    expect((await uninstallCodexHook(hooksPath)).removed).toBe(1);
    expect(await readFile(fragment, "utf8")).toBe('{"hooks":{}}');
  });

  it("keeps previous standalone backups through reinstall and uninstall", async () => {
    process.env.PATH = "";
    const home = await createTempDir();
    const path = join(home, "hooks.json");
    const original = '{"hooks":{"SessionStart":[{"hooks":[{"type":"command","command":"echo keep"}]}]}}\n';
    await writeFile(path, original);
    await writeFile(`${path}.bak`, "older backup\n");
    expect((await installCodexHook(path)).backupPath).toBe(`${path}.bak.1`);
    const installed = await readFile(path, "utf8");
    expect((await installCodexHook(path)).backupPath).toBeUndefined();
    expect(await readFile(path, "utf8")).toBe(installed);
    expect((await uninstallCodexHook(path)).backupPath).toBe(`${path}.bak.2`);
    const removed = await readFile(path, "utf8");
    expect(JSON.parse(removed)).toEqual(JSON.parse(original));
    expect(await uninstallCodexHook(path)).toMatchObject({ removed: 0, writer: "standalone" });
    expect(await readFile(path, "utf8")).toBe(removed);
    expect(await readFile(`${path}.bak`, "utf8")).toBe("older backup\n");
    expect(await readFile(`${path}.bak.1`, "utf8")).toBe(original);
    expect(await readFile(`${path}.bak.2`, "utf8")).toBe(installed);
    expect(existsSync(`${path}.bak.3`)).toBe(false);
  });

  it.skipIf(process.platform === "win32")("keeps standalone backup files private on install and removal", async () => {
    process.env.PATH = "";
    const path = join(await createTempDir(), "hooks.json");
    await writeFile(path, "{}\n");
    await installCodexHook(path);
    await uninstallCodexHook(path);
    expect((await stat(`${path}.bak`)).mode & 0o777).toBe(0o600);
    expect((await stat(`${path}.bak.1`)).mode & 0o777).toBe(0o600);
  });

  it("leaves absent standalone hooks alone on removal", async () => {
    process.env.PATH = "";
    const home = await createTempDir();
    const path = join(home, "hooks.json");
    await uninstallCodexHook(path);
    expect(existsSync(path)).toBe(false);
  });

  it("preserves unrelated standalone hooks on removal", async () => {
    process.env.PATH = "";
    const path = join(await createTempDir(), "hooks.json");
    const original = '{"hooks":{}, "other":"keep"}\n';
    await writeFile(path, original, { flag: "wx" });
    expect((await uninstallCodexHook(path)).backupPath).toBeUndefined();
    expect(await readFile(path, "utf8")).toBe(original);
    expect(existsSync(`${path}.bak`)).toBe(false);
  });

  it("installs a single tokenjuice PostToolUse hook and preserves unrelated hooks", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    process.env.PATH = "";
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          PermissionRequest: [
            {
              matcher: "^Bash$",
              hooks: [
                {
                  type: "command",
                  command: "python3 /tmp/permission.py",
                  commandWindows: "powershell -File C:\\tmp\\permission.ps1",
                  async: true,
                },
                { type: "agent" },
              ],
            },
          ],
          SessionStart: [
            {
              hooks: [{ type: "command", command: "echo session" }],
            },
          ],
          PostToolUse: [
            {
              matcher: "^Bash$",
              hooks: [
                { type: "command", command: "python3 /tmp/post_tool_use_tokenjuice.py" },
                { type: "command", command: "echo nested-keep", timeout: 9 },
              ],
            },
            {
              matcher: "^Bash$",
              hooks: [{ type: "command", command: "echo keep-me", statusMessage: "keep me" }],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const result = await installCodexHook(hooksPath);
    const parsed = JSON.parse(await readFile(hooksPath, "utf8")) as {
      hooks: Record<string, Array<{ matcher?: string; hooks: Array<Record<string, unknown>> }>>;
    };

    expect(result.hooksPath).toBe(hooksPath);
    expect(result.backupPath).toBe(`${hooksPath}.bak`);
    expect(parsed.hooks.PermissionRequest?.[0]?.hooks).toEqual([
      {
        type: "command",
        command: "python3 /tmp/permission.py",
        commandWindows: "powershell -File C:\\tmp\\permission.ps1",
        async: true,
      },
      { type: "agent" },
    ]);
    expect(parsed.hooks.SessionStart).toHaveLength(1);
    expect(parsed.hooks.PostToolUse).toHaveLength(3);
    expect(parsed.hooks.PostToolUse[0]?.hooks).toEqual([
      { type: "command", command: "echo nested-keep", timeout: 9 },
    ]);
    expect(parsed.hooks.PostToolUse[1]?.hooks[0]?.command).toBe("echo keep-me");
    expect(parsed.hooks.PostToolUse[2]?.matcher).toBe("^Bash$");
    expect(parsed.hooks.PostToolUse[2]?.hooks[0]?.command).toContain("codex-post-tool-use");
    expect(parsed.hooks.PostToolUse[2]?.hooks[0]?.statusMessage).toBe("compacting bash output with tokenjuice");
    expect(parsed.hooks.PostToolUse[2]?.hooks[0]?.timeout).toBe(30);
  });

  it("prefers a stable tokenjuice launcher from PATH when installing the hook", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(
      launcherPath,
      "#!/usr/bin/env bash\nexit 0\n",
      { encoding: "utf8", mode: 0o755 },
    );

    const result = await installCodexHook(hooksPath);
    const parsed = JSON.parse(await readFile(hooksPath, "utf8")) as {
      hooks: Record<string, Array<{ hooks: Array<{ command: string }> }>>;
    };

    expect(result.command).toBe(`${launcherPath} codex-post-tool-use`);
    expect(parsed.hooks.PostToolUse?.[0]?.hooks[0]?.command).toBe(`${launcherPath} codex-post-tool-use`);
  });

  it("pins the current Node runtime when the installed launcher resolves to JavaScript", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const wrongNodePath = join(binDir, "node");
    const installedCliPath = join(home, "lib", "tokenjuice", "dist", "cli", "main.js");
    const nodePath = join(home, "node");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await mkdir(dirname(installedCliPath), { recursive: true });
    await writeFile(wrongNodePath, "#!/usr/bin/env bash\nexit 99\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(installedCliPath, "#!/usr/bin/env node\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(nodePath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await symlink(installedCliPath, launcherPath);

    const result = await installCodexHook(hooksPath, { nodePath });
    const parsed = JSON.parse(await readFile(hooksPath, "utf8")) as {
      hooks: Record<string, Array<{ hooks: Array<{ command: string }> }>>;
    };

    expect(result.command).toBe(`${nodePath} ${launcherPath} codex-post-tool-use`);
    expect(parsed.hooks.PostToolUse?.[0]?.hooks[0]?.command).toBe(
      `${nodePath} ${launcherPath} codex-post-tool-use`,
    );
  });

  it.skipIf(process.platform === "win32").each([
    ["node", "."],
    ["node@22", "Homebrew"],
  ])(
    "migrates a %s hook from %s/Cellar and keeps it working across a formula upgrade",
    async (formula, repository) => {
      const home = await createTempDir();
      const hooksPath = join(home, "hooks.json");
      const featureFlagConfigPath = join(home, "config.toml");
      const launcher = join(home, "bin", "tokenjuice");
      const script = join(home, "cli.js");
      const oldKeg = join(home, repository, "Cellar", formula, "22.1.0");
      const newKeg = join(home, repository, "Cellar", formula, "22.2.0");
      const opt = join(home, "opt", formula);
      const oldNode = join(oldKeg, "bin", "node");
      const newNode = join(newKeg, "bin", "node");
      const optNode = join(opt, "bin", "node");

      process.env.PATH = dirname(launcher);
      await mkdir(dirname(launcher), { recursive: true });
      await writeFile(script, "#!/usr/bin/env node\n", { mode: 0o755 });
      await symlink(script, launcher);
      await mkdir(dirname(opt), { recursive: true });
      for (const node of [oldNode, newNode]) {
        await mkdir(dirname(node), { recursive: true });
        await writeFile(node, "#!/bin/sh\nexit 0\n", { mode: 0o755 });
      }
      await writeFile(featureFlagConfigPath, "[features]\nhooks = true\n");

      const originalExecPath = process.execPath;
      try {
        process.execPath = oldNode;
        await symlink(newKeg, opt);
        const options = { featureFlagConfigPath };
        const legacy = await installCodexHook(hooksPath, options);
        expect(parseShellWords(legacy.command)).toEqual([oldNode, launcher, "codex-post-tool-use"]);

        await rm(opt);
        await symlink(oldKeg, opt);
        const stale = await doctorCodexHook(hooksPath, options);
        expect(stale.status).toBe("warn");
        expect(stale.fixCommand).toBe("tokenjuice install codex");
        const explicit = await installCodexHook(hooksPath, { ...options, nodePath: oldNode });
        expect(explicit.command).toBe(legacy.command);
        const repaired = await installCodexHook(hooksPath, options);
        expect(parseShellWords(repaired.command)).toEqual([optNode, launcher, "codex-post-tool-use"]);

        await rm(opt);
        await symlink(newKeg, opt);
        await rm(oldKeg, { recursive: true });
        process.execPath = newNode;
        const afterUpgrade = await doctorCodexHook(hooksPath, options);
        expect(afterUpgrade.status).toBe("ok");
        expect(afterUpgrade.detectedCommand).toBe(repaired.command);
        expect(afterUpgrade.duplicateHookCount).toBe(0);
      } finally {
        process.execPath = originalExecPath;
      }
    },
  );

  it("does not persist the no-omit environment in the installed hook command", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");

    process.env.PATH = binDir;
    process.env.TOKENJUICE_NO_OMISSION = "1";
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });

    const result = await installCodexHook(hooksPath);
    const parsed = JSON.parse(await readFile(hooksPath, "utf8")) as {
      hooks: Record<string, Array<{ hooks: Array<{ command: string }> }>>;
    };

    expect(result.command).toBe(`${launcherPath} codex-post-tool-use`);
    expect(parsed.hooks.PostToolUse?.[0]?.hooks[0]?.command).toBe(
      `${launcherPath} codex-post-tool-use`,
    );
  });

  it("persists no-omit only when explicitly requested", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });

    const result = await installCodexHook(hooksPath, { noOmit: true });
    const parsed = JSON.parse(await readFile(hooksPath, "utf8")) as {
      hooks: Record<string, Array<{ hooks: Array<{ command: string }> }>>;
    };

    expect(result.command).toBe(`${launcherPath} codex-post-tool-use --no-omit`);
    expect(parsed.hooks.PostToolUse?.[0]?.hooks[0]?.command).toBe(
      `${launcherPath} codex-post-tool-use --no-omit`,
    );
  });

  it("removes legacy omission flags when reinstalling without explicit policy", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });

    for (const legacyFlag of ["--allow-omit", "--no-omit"]) {
      await writeFile(hooksPath, `${JSON.stringify({
        hooks: {
          PostToolUse: [{
            matcher: "^Bash$",
            hooks: [{
              type: "command",
              command: `${launcherPath} codex-post-tool-use ${legacyFlag}`,
              statusMessage: "compacting bash output with tokenjuice",
              timeout: 30,
            }],
          }],
        },
      }, null, 2)}\n`, "utf8");

      const result = await installCodexHook(hooksPath);
      const parsed = JSON.parse(await readFile(hooksPath, "utf8")) as {
        hooks: Record<string, Array<{ hooks: Array<{ command: string }> }>>;
      };

      expect(result.command).toBe(`${launcherPath} codex-post-tool-use`);
      expect(parsed.hooks.PostToolUse?.[0]?.hooks[0]?.command).toBe(
        `${launcherPath} codex-post-tool-use`,
      );
    }
  });

  it("can install a local codex hook without preferring PATH", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const localNodePath = join(home, "node");
    const localCliPath = join(home, "dist", "cli", "main.js");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await mkdir(join(home, "dist", "cli"), { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(localNodePath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(localCliPath, "console.log('tokenjuice');\n", "utf8");

    const result = await installCodexHook(hooksPath, {
      local: true,
      binaryPath: localCliPath,
      nodePath: localNodePath,
    });
    const parsed = JSON.parse(await readFile(hooksPath, "utf8")) as {
      hooks: Record<string, Array<{ hooks: Array<{ command: string }> }>>;
    };

    expect(result.command).toBe(`${localNodePath} ${localCliPath} codex-post-tool-use`);
    expect(parsed.hooks.PostToolUse?.[0]?.hooks[0]?.command).toBe(`${localNodePath} ${localCliPath} codex-post-tool-use`);
  });

  it("can uninstall the tokenjuice Codex hook without touching unrelated hooks", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    process.env.PATH = "";
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          SessionStart: [
            {
              hooks: [{ type: "command", command: "echo session" }],
            },
          ],
          PostToolUse: [
            {
              matcher: "^Bash$",
              hooks: [{ type: "command", command: "echo keep-me", statusMessage: "keep me" }],
            },
            {
              matcher: "^Bash$",
              hooks: [
                { type: "command", command: "python3 /tmp/post_tool_use_tokenjuice.py", statusMessage: "compacting bash output with tokenjuice" },
                { type: "command", command: "echo nested-keep", timeout: 9 },
              ],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const result = await uninstallCodexHook(hooksPath);
    const parsed = JSON.parse(await readFile(hooksPath, "utf8")) as {
      hooks: Record<string, Array<{ matcher?: string; hooks: Array<{ command: string; statusMessage?: string }> }>>;
    };

    expect(result.hooksPath).toBe(hooksPath);
    expect(result.backupPath).toBe(`${hooksPath}.bak`);
    expect(result.removed).toBe(1);
    expect(parsed.hooks.SessionStart).toHaveLength(1);
    expect(parsed.hooks.PostToolUse).toHaveLength(2);
    expect(parsed.hooks.PostToolUse?.[0]?.hooks[0]?.command).toBe("echo keep-me");
    expect(parsed.hooks.PostToolUse?.[1]?.hooks).toEqual([
      { type: "command", command: "echo nested-keep", timeout: 9 },
    ]);
  });
});

describe("doctorCodexHook", () => {
  it("reports a healthy installed launcher hook", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    const featureFlagConfigPath = join(home, "config.toml");
    await writeFile(featureFlagConfigPath, "[features]\ncodex_hooks = true\n", "utf8");
    await installCodexHook(hooksPath, { featureFlagConfigPath });

    const report = await doctorCodexHook(hooksPath, { featureFlagConfigPath });

    expect(report.status).toBe("ok");
    expect(report.detectedCommand).toBe(`${launcherPath} codex-post-tool-use`);
    expect(report.detectedCommands).toEqual([
      {
        location: "PostToolUse[0].hooks[0]",
        command: `${launcherPath} codex-post-tool-use`,
        checkedPaths: [launcherPath],
        missingPaths: [],
        nonExecutablePaths: [],
      },
    ]);
    expect(report.duplicateHookCount).toBe(0);
    expect(report.nonExecutablePaths).toEqual([]);
    expect(report.runtimeMismatches).toEqual([]);
    expect(report.packageVersionMismatches).toEqual([]);
    expect(report.issues).toEqual([]);
    expect(report.featureFlag.enabled).toBe(true);
  });

  it("keeps a neutral hook healthy when the environment enables no omission", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await installCodexHook(hooksPath);

    process.env.TOKENJUICE_NO_OMISSION = "1";
    const report = await doctorCodexHook(hooksPath);

    expect(report.status).toBe("ok");
    expect(report.expectedCommand).toBe(`${launcherPath} codex-post-tool-use`);
    expect(report.detectedCommand).toBe(`${launcherPath} codex-post-tool-use`);
    expect(report.fixCommand).toBe("tokenjuice install codex");
    expect(report.issues).toEqual([]);
  });

  it("reports installed omission flags as stale unless explicitly requested", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const featureFlagConfigPath = join(home, "config.toml");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(featureFlagConfigPath, "[features]\ncodex_hooks = true\n", "utf8");

    for (const staleFlag of ["--allow-omit", "--no-omit"]) {
      await writeFile(hooksPath, `${JSON.stringify({
        hooks: {
          PostToolUse: [{
            matcher: "^Bash$",
            hooks: [{
              type: "command",
              command: `${launcherPath} codex-post-tool-use ${staleFlag}`,
              statusMessage: "compacting bash output with tokenjuice",
              timeout: 30,
            }],
          }],
        },
      }, null, 2)}\n`, "utf8");

      const report = await doctorCodexHook(hooksPath, { featureFlagConfigPath });

      expect(report.status).toBe("warn");
      expect(report.expectedCommand).toBe(`${launcherPath} codex-post-tool-use`);
      expect(report.detectedCommand).toBe(`${launcherPath} codex-post-tool-use ${staleFlag}`);
      expect(report.fixCommand).toBe("tokenjuice install codex");
      expect(report.issues).toContain(
        "configured Codex hook command does not match the current recommended command",
      );
    }

    const explicitReport = await doctorCodexHook(hooksPath, {
      featureFlagConfigPath,
      noOmit: true,
    });
    expect(explicitReport.status).toBe("ok");
    expect(explicitReport.expectedCommand).toBe(`${launcherPath} codex-post-tool-use --no-omit`);
    expect(explicitReport.fixCommand).toBe("tokenjuice install codex --no-omit");
    expect(explicitReport.issues).toEqual([]);
  });

  it("warns for an npm launcher-only hook and accepts the pinned Node command", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const installedCliPath = join(home, "lib", "tokenjuice", "dist", "cli", "main.js");
    const nodePath = join(home, "node");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await mkdir(dirname(installedCliPath), { recursive: true });
    await writeFile(installedCliPath, "#!/usr/bin/env node\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(nodePath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await symlink(installedCliPath, launcherPath);
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          PostToolUse: [
            {
              matcher: "^Bash$",
              hooks: [
                {
                  type: "command",
                  command: `${launcherPath} codex-post-tool-use`,
                  statusMessage: "compacting bash output with tokenjuice",
                  timeout: 30,
                },
              ],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const staleReport = await doctorCodexHook(hooksPath, { nodePath });

    expect(staleReport.status).toBe("warn");
    expect(staleReport.detectedCommand).toBe(`${launcherPath} codex-post-tool-use`);
    expect(staleReport.expectedCommand).toBe(`${nodePath} ${launcherPath} codex-post-tool-use`);
    expect(staleReport.issues).toContain(
      "configured Codex hook command does not match the current recommended command",
    );

    await installCodexHook(hooksPath, { nodePath });
    const currentReport = await doctorCodexHook(hooksPath, { nodePath });

    expect(currentReport.status).toBe("ok");
    expect(currentReport.detectedCommand).toBe(`${nodePath} ${launcherPath} codex-post-tool-use`);
    expect(currentReport.detectedCommands[0]).toMatchObject({
      location: "PostToolUse[0].hooks[0]",
      command: `${nodePath} ${launcherPath} codex-post-tool-use`,
      runtimePath: nodePath,
    });
    expect(currentReport.issues).toEqual([]);

    await rm(launcherPath);
    const missingLauncherReport = await doctorCodexHook(hooksPath, {
      binaryPath: installedCliPath,
      nodePath,
    });

    expect(missingLauncherReport.status).toBe("broken");
    expect(missingLauncherReport.checkedPaths).toContain(launcherPath);
    expect(missingLauncherReport.missingPaths).toContain(launcherPath);
  });

  it("reports a launcher mismatch when only the Node runtime lives in the Homebrew Cellar", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const nodePath = join(home, "Cellar", "node", "26.0.0", "bin", "node");
    const installed = join(home, "installed", "tokenjuice");
    const current = join(home, "current", "tokenjuice");
    const script = join(home, "main.js");
    await mkdir(dirname(nodePath), { recursive: true });
    await writeFile(nodePath, "#!/bin/sh\nexit 0\n", { mode: 0o755 });
    await writeFile(script, "", { mode: 0o755 });
    for (const launcher of [installed, current]) {
      await mkdir(dirname(launcher));
      await symlink(script, launcher);
    }
    process.env.CODEX_HOME = home;
    process.env.PATH = dirname(installed);
    await installCodexHook(hooksPath, { nodePath });
    process.env.PATH = dirname(current);
    const report = await doctorCodexHook(hooksPath, { nodePath });

    expect(report.status).toBe("warn");
    expect(report.runtimeMismatches).toEqual([]);
    expect(report.issues).toEqual(["configured Codex hook command does not match the current recommended command"]);
  });

  it("warns when the expected launcher points to another installed Tokenjuice version", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const launcherPath = join(home, "bin", "tokenjuice");
    const root = join(home, "lib", "node_modules", "tokenjuice");
    const cli = join(root, "dist", "cli", "main.js");
    const manifest = join(root, "package.json");
    await mkdir(dirname(launcherPath), { recursive: true });
    await mkdir(dirname(cli), { recursive: true });
    await writeFile(cli, "throw new Error('do not execute');\n", { mode: 0o755 });
    await symlink(cli, launcherPath);
    await writeFile(manifest, JSON.stringify({ name: "tokenjuice", version: "0.0.1" }));
    process.env.CODEX_HOME = home;
    process.env.PATH = dirname(launcherPath);
    await installCodexHook(hooksPath);

    const report = await doctorCodexHook(hooksPath);
    expect(report.detectedCommand).toBe(report.expectedCommand);
    expect(report.status).toBe("warn");
    expect(report.packageVersionMismatches).toEqual([{
      location: "PostToolUse[0].hooks[0]",
      launcherPath,
      resolvedPath: await realpath(cli),
      resolvedVersion: "0.0.1",
      expectedVersion: PACKAGE_VERSION,
    }]);
    expect(report.issues).toEqual([
      `configured Codex hook launcher resolves to tokenjuice 0.0.1, but this tokenjuice is ${PACKAGE_VERSION}`,
    ]);
    expect(report.fixCommand).not.toContain("brew");

    await writeFile(manifest, JSON.stringify({ name: "tokenjuice", version: PACKAGE_VERSION }));
    expect((await doctorCodexHook(hooksPath)).status).toBe("ok");
  });

  it("warns when the stable launcher resolves to an older Homebrew tokenjuice version", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "opt", "homebrew", "bin");
    const cellarBinDir = join(home, "opt", "homebrew", "Cellar", "tokenjuice", "0.0.1", "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const resolvedLauncherPath = join(cellarBinDir, "tokenjuice");
    const featureFlagConfigPath = join(home, "config.toml");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await mkdir(cellarBinDir, { recursive: true });
    await writeFile(resolvedLauncherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await symlink(resolvedLauncherPath, launcherPath);
    await writeFile(featureFlagConfigPath, "[features]\ncodex_hooks = true\n", "utf8");
    await installCodexHook(hooksPath, { featureFlagConfigPath });

    const report = await doctorCodexHook(hooksPath, { featureFlagConfigPath });

    expect(report.status).toBe("warn");
    expect(report.detectedCommand).toBe(`${launcherPath} codex-post-tool-use`);
    expect(report.fixCommand).toBe("brew upgrade tokenjuice");
    expect(report.issues).toContain(
      `configured Codex hook launcher resolves to Homebrew tokenjuice 0.0.1, but this tokenjuice is ${PACKAGE_VERSION}`,
    );
    expect(report.packageVersionMismatches).toEqual([
      {
        location: "PostToolUse[0].hooks[0]",
        launcherPath,
        resolvedPath: await realpath(resolvedLauncherPath),
        resolvedVersion: "0.0.1",
        expectedVersion: PACKAGE_VERSION,
      },
    ]);
    expect(report.issues).not.toContain("configured Codex hook command does not match the current recommended command");

    const policyReport = await doctorCodexHook(hooksPath, {
      featureFlagConfigPath,
      noOmit: true,
    });
    expect(policyReport.status).toBe("warn");
    expect(policyReport.expectedCommand).toBe(`${launcherPath} codex-post-tool-use --no-omit`);
    expect(policyReport.detectedCommand).toBe(`${launcherPath} codex-post-tool-use`);
    expect(policyReport.fixCommand).toBe(
      "brew upgrade tokenjuice && tokenjuice install codex --no-omit",
    );
    expect(policyReport.issues).toContain(
      "configured Codex hook command does not match the current recommended command",
    );
  });

  it("reports every managed command and duplicate Codex hooks", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const launcherPath = join(home, "tokenjuice");
    const command = `${launcherPath} codex-post-tool-use`;

    process.env.PATH = "";
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          PostToolUse: [
            {
              matcher: "^Bash$",
              hooks: [
                {
                  type: "command",
                  command,
                  statusMessage: "compacting bash output with tokenjuice",
                  timeout: 10,
                },
              ],
            },
            {
              matcher: "^Bash$",
              hooks: [
                {
                  type: "command",
                  command,
                  statusMessage: "compacting bash output with tokenjuice",
                  timeout: 10,
                },
              ],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const report = await doctorCodexHook(hooksPath, {
      local: true,
      binaryPath: launcherPath,
    });

    expect(report.status).toBe("warn");
    expect(report.detectedCommands.map((entry) => entry.location)).toEqual([
      "PostToolUse[0].hooks[0]",
      "PostToolUse[1].hooks[0]",
    ]);
    expect(report.duplicateHookCount).toBe(1);
    expect(report.issues).toContain(
      "configured Codex hooks contain 2 tokenjuice commands; expected exactly one managed hook",
    );
  });

  it("reports absolute Node runtime drift without executing the configured hook", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const configuredNodePath = join(home, "old", "bin", "node");
    const expectedNodePath = join(home, "current", "bin", "node");
    const launcherPath = join(home, "tokenjuice");
    const command = `${configuredNodePath} ${launcherPath} codex-post-tool-use`;

    process.env.PATH = "";
    await mkdir(join(home, "old", "bin"), { recursive: true });
    await mkdir(join(home, "current", "bin"), { recursive: true });
    await writeFile(configuredNodePath, "#!/usr/bin/env bash\nexit 91\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(expectedNodePath, "#!/usr/bin/env bash\nexit 92\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 93\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          PostToolUse: [
            {
              matcher: "^Bash$",
              hooks: [
                {
                  type: "command",
                  command,
                  statusMessage: "compacting bash output with tokenjuice",
                  timeout: 10,
                },
              ],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const report = await doctorCodexHook(hooksPath, {
      local: true,
      binaryPath: launcherPath,
      nodePath: expectedNodePath,
    });

    expect(report.status).toBe("warn");
    expect(report.runtimeMismatches).toEqual([
      {
        location: "PostToolUse[0].hooks[0]",
        configuredPath: configuredNodePath,
        expectedPath: expectedNodePath,
      },
    ]);
    expect(report.issues).toContain(
      `configured Codex hook PostToolUse[0].hooks[0] uses Node runtime ${configuredNodePath}, but this tokenjuice uses ${expectedNodePath}`,
    );
  });

  it("reports present but non-executable hook paths as broken", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const launcherPath = join(home, "tokenjuice");
    const command = `${launcherPath} codex-post-tool-use`;

    process.env.PATH = "";
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o644 });
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          PostToolUse: [
            {
              matcher: "^Bash$",
              hooks: [
                {
                  type: "command",
                  command,
                  statusMessage: "compacting bash output with tokenjuice",
                  timeout: 10,
                },
              ],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const report = await doctorCodexHook(hooksPath, {
      local: true,
      binaryPath: launcherPath,
    });

    expect(report.status).toBe("broken");
    expect(report.missingPaths).toEqual([]);
    expect(report.nonExecutablePaths).toEqual([launcherPath]);
    expect(report.issues).toContain("configured Codex hook points at non-executable path");
  });

  it("treats absent hooks feature flag as enabled for current Codex", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const featureFlagConfigPath = join(home, "config.toml");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await installCodexHook(hooksPath, { featureFlagConfigPath });

    const report = await doctorCodexHook(hooksPath, { featureFlagConfigPath });

    expect(report.status).toBe("ok");
    expect(report.featureFlag.enabled).toBe(true);
    expect(report.featureFlag.keyPresent).toBe(false);
    expect(report.featureFlag.defaultEnabled).toBe(true);
    expect(report.issues).toEqual([]);
  });

  it("warns when the modern hooks feature flag is explicitly disabled", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const featureFlagConfigPath = join(home, "config.toml");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(featureFlagConfigPath, "[features]\nhooks = false\n", "utf8");
    await installCodexHook(hooksPath, { featureFlagConfigPath });

    const report = await doctorCodexHook(hooksPath, { featureFlagConfigPath });

    expect(report.status).toBe("warn");
    expect(report.featureFlag.enabled).toBe(false);
    expect(report.featureFlag.key).toBe("hooks");
    expect(report.issues).toContain(
      "Codex feature flag `hooks` is disabled — the configured hook will not fire",
    );
  });

  it("reports Codex approval and sandbox posture from config.toml", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const featureFlagConfigPath = join(home, "config.toml");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(
      featureFlagConfigPath,
      'approval_policy = "on-request"\nsandbox_mode = "workspace-write"\napprovals_reviewer = "auto_review"\n\n[features]\nhooks = true\n',
      "utf8",
    );
    await installCodexHook(hooksPath, { featureFlagConfigPath });

    const report = await doctorCodexHook(hooksPath, { featureFlagConfigPath });

    expect(report.status).toBe("ok");
    expect(report.featureFlag.key).toBe("hooks");
    expect(report.runtimeConfig).toMatchObject({
      configPath: featureFlagConfigPath,
      configExists: true,
      approvalPolicy: "on-request",
      sandboxMode: "workspace-write",
      approvalsReviewer: "auto_review",
    });
  });

  it("reports disabled when the tokenjuice Codex hook is not installed", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    process.env.PATH = "";
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          SessionStart: [
            {
              hooks: [{ type: "command", command: "echo session" }],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const report = await doctorCodexHook(hooksPath);

    expect(report.status).toBe("disabled");
    expect(report.detectedCommand).toBeUndefined();
    expect(report.issues).toEqual([]);
    expect(report.fixCommand).toBe("tokenjuice install codex");
  });

  it("flags stale Homebrew Cellar hook commands as broken", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const staleCommand = `${process.execPath} /opt/homebrew/Cellar/tokenjuice/0.2.0/libexec/dist/cli/main.js codex-post-tool-use`;

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          PostToolUse: [
            {
              matcher: "^Bash$",
              hooks: [{ type: "command", command: staleCommand, statusMessage: "compacting bash output with tokenjuice" }],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const report = await doctorCodexHook(hooksPath);

    expect(report.status).toBe("broken");
    expect(report.detectedCommand).toBe(staleCommand);
    expect(report.issues).toContain("configured Codex hook is pinned to a versioned Homebrew Cellar path");
    expect(report.missingPaths).toContain("/opt/homebrew/Cellar/tokenjuice/0.2.0/libexec/dist/cli/main.js");
    expect(report.fixCommand).toBe("tokenjuice install codex");
  });

  it("warns about low timeouts on non-tokenjuice Codex hooks", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const featureFlagConfigPath = join(home, "config.toml");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(featureFlagConfigPath, "[features]\ncodex_hooks = true\n", "utf8");
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          SessionStart: [
            {
              hooks: [{ type: "command", command: "$HOME/bin/agent-attn-set reset codex", timeout: 2 }],
            },
          ],
          UserPromptSubmit: [
            {
              hooks: [{ type: "command", command: "$HOME/bin/agent-attn-set reset codex", timeout: 2 }],
            },
          ],
          Stop: [
            {
              hooks: [{ type: "command", command: "$HOME/bin/agent-attn-set waiting codex", timeout: 2 }],
            },
          ],
          PostToolUse: [
            {
              matcher: "^Bash$",
              hooks: [{ type: "command", command: `${launcherPath} codex-post-tool-use`, statusMessage: "compacting bash output with tokenjuice", timeout: 10 }],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const report = await doctorCodexHook(hooksPath, { featureFlagConfigPath });

    expect(report.status).toBe("warn");
    expect(report.issues).toContain(
      'non-tokenjuice Codex hook SessionStart[0].hooks[0] uses a low 2s timeout for "$HOME/bin/agent-attn-set reset codex" — consider 6s or higher',
    );
    expect(report.issues).toContain(
      'non-tokenjuice Codex hook UserPromptSubmit[0].hooks[0] uses a low 2s timeout for "$HOME/bin/agent-attn-set reset codex" — consider 6s or higher',
    );
    expect(report.issues).toContain(
      'non-tokenjuice Codex hook Stop[0].hooks[0] uses a low 2s timeout for "$HOME/bin/agent-attn-set waiting codex" — consider 6s or higher',
    );
  });

  it("warns when the tokenjuice Codex hook is missing the timeout safety cap", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const featureFlagConfigPath = join(home, "config.toml");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(featureFlagConfigPath, "[features]\nhooks = true\n", "utf8");
    await writeFile(
      hooksPath,
      `${JSON.stringify({
        hooks: {
          PostToolUse: [
            {
              matcher: "^Bash$",
              hooks: [{ type: "command", command: `${launcherPath} codex-post-tool-use`, statusMessage: "compacting bash output with tokenjuice" }],
            },
          ],
        },
      }, null, 2)}\n`,
      "utf8",
    );

    const report = await doctorCodexHook(hooksPath, { featureFlagConfigPath });

    expect(report.status).toBe("warn");
    expect(report.issues).toContain(
      "configured Codex tokenjuice hook timeout is missing or stale; run tokenjuice install codex to add the 30s safety cap",
    );
  });

  it("reports a healthy local codex hook when asked to check local mode", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const binDir = join(home, "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const localNodePath = join(home, "node");
    const localCliPath = join(home, "dist", "cli", "main.js");

    process.env.PATH = binDir;
    await mkdir(binDir, { recursive: true });
    await mkdir(join(home, "dist", "cli"), { recursive: true });
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(localNodePath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(localCliPath, "console.log('tokenjuice');\n", "utf8");

    const featureFlagConfigPath = join(home, "config.toml");
    await writeFile(featureFlagConfigPath, "[features]\ncodex_hooks = true\n", "utf8");
    await installCodexHook(hooksPath, {
      local: true,
      binaryPath: localCliPath,
      nodePath: localNodePath,
      featureFlagConfigPath,
    });

    const report = await doctorCodexHook(hooksPath, {
      local: true,
      binaryPath: localCliPath,
      nodePath: localNodePath,
      featureFlagConfigPath,
    });

    expect(report.status).toBe("ok");
    expect(report.detectedCommand).toBe(`${localNodePath} ${localCliPath} codex-post-tool-use`);
    expect(report.fixCommand).toBe("tokenjuice install codex --local");
    expect(report.issues).toEqual([]);
  });

  it("flags stale local codex builds when source is newer than dist", async () => {
    const home = await createTempDir();
    const hooksPath = join(home, "hooks.json");
    const localNodePath = join(home, "node");
    const localCliPath = join(home, "dist", "cli", "main.js");
    const sourcePath = join(home, "src", "core", "codex.ts");
    const oldTime = new Date("2026-04-15T00:00:00.000Z");
    const newTime = new Date("2026-04-16T00:00:00.000Z");

    await mkdir(join(home, "dist", "cli"), { recursive: true });
    await mkdir(join(home, "src", "core"), { recursive: true });
    await writeFile(localNodePath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(localCliPath, "console.log('tokenjuice');\n", "utf8");
    await writeFile(sourcePath, "export const changed = true;\n", "utf8");
    await utimes(localCliPath, oldTime, oldTime);
    await utimes(sourcePath, newTime, newTime);

    await installCodexHook(hooksPath, {
      local: true,
      binaryPath: localCliPath,
      nodePath: localNodePath,
    });

    const report = await doctorCodexHook(hooksPath, {
      local: true,
      binaryPath: localCliPath,
      nodePath: localNodePath,
    });

    expect(report.status).toBe("warn");
    expect(report.issues).toContain("local Codex hook target is older than the source tree");
    expect(report.fixCommand).toBe("pnpm build && tokenjuice install codex --local");
  });
});

describe("runCodexPostToolUseHook", () => {
  it("keeps short output when the complete observation would cost more", async () => {
    const home = await createTempDir();
    const artifacts = await createTempDir();
    process.env.CODEX_HOME = home;
    process.env.TOKENJUICE_ARTIFACT_DIR = artifacts;
    process.env.TOKENJUICE_STATS = "1";
    const raw = "On branch fixture\nChanges not staged for commit:\n\tmodified:   src/small.ts\n\nno changes added to commit\n";
    const { stdout } = await captureStdio(() => runCodexPostToolUseHook(JSON.stringify({
      hook_event_name: "PostToolUse", tool_name: "Bash", exit_code: 0,
      tool_input: { command: "git status" }, tool_response: raw,
    })));
    expect(stdout).toBe("");
    const metadata = await listArtifactMetadata(artifacts);
    expect(metadata).toHaveLength(1);
    expect(metadata[0]?.metadata.reducedChars).toBe(countTextChars(raw));
    expect(metadata[0]?.metadata.ratio).toBe(1);
  });

  it("records complete delivered observation and recovery overhead exactly once", async () => {
    const home = await createTempDir();
    const artifacts = await createTempDir();
    process.env.CODEX_HOME = home;
    process.env.TOKENJUICE_ARTIFACT_DIR = artifacts;
    process.env.TOKENJUICE_STATS = "1";
    process.env.TOKENJUICE_CODEX_STORE = "1";
    const raw = Array.from({ length: 100 }, (_, index) => `${index.toString(16).padStart(7, "a")} feat: change ${index}`).join("\n");
    const { stdout } = await captureStdio(() => runCodexPostToolUseHook(JSON.stringify({
      hook_event_name: "PostToolUse", tool_name: "Bash", exit_code: 0,
      tool_input: { command: "git log --oneline" }, tool_response: raw,
    })));
    const response = parseCodexReplacementOutput(stdout);
    const observation = parseCodexObservation(response.stopReason);
    expect(observation).toHaveProperty("recoveryReference");
    const metadata = await listArtifactMetadata(artifacts);
    expect(metadata).toHaveLength(1);
    expect(metadata[0]?.metadata.reducedChars).toBe(countTextChars(response.stopReason));
    expect(metadata[0]?.metadata.reducedChars).toBeLessThan(countTextChars(raw));
    const stored = await listArtifacts(artifacts);
    expect(stored).toHaveLength(1);
    const sidecar = JSON.parse(await readFile(stored[0]!.metadataPath, "utf8"));
    expect(sidecar.reducedChars).toBe(countTextChars(response.stopReason));
  });

  it("skips oversized Bash output without adding developer context", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "bin/rails test",
      },
      tool_response: "x".repeat(1024 * 1024 + 1),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rawBytes?: number;
      rewrote?: boolean;
      skipped?: string;
    };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.rawBytes).toBe(1024 * 1024 + 1);
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("response-too-large");
  });

  it("measures the response safety limit in UTF-8 bytes", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const atLimitPayload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "printf output",
      },
      tool_response: "\u00e9".repeat((1024 * 1024) / 2),
    });
    const atLimit = await captureStdio(() => runCodexPostToolUseHook(atLimitPayload));
    const atLimitDebug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      skipped?: string;
    };

    expect(atLimit.code).toBe(0);
    expect(atLimit.stderr).toBe("");
    expect(atLimitDebug.skipped).not.toBe("response-too-large");

    const overLimitPayload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "printf output",
      },
      tool_response: "\u00e9".repeat((1024 * 1024) / 2 + 1),
    });
    const overLimit = await captureStdio(() => runCodexPostToolUseHook(overLimitPayload));
    const overLimitDebug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rawBytes?: number;
      skipped?: string;
    };

    expect(overLimit.code).toBe(0);
    expect(overLimit.stdout).toBe("");
    expect(overLimit.stderr).toBe("");
    expect(overLimitDebug.rawBytes).toBe(1024 * 1024 + 2);
    expect(overLimitDebug.skipped).toBe("response-too-large");
  });

  it("counts ANSI escape bytes toward the response safety limit", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;
    const ansiSequence = "\u001b[31m";
    const toolResponse = ansiSequence.repeat(Math.floor((1024 * 1024) / Buffer.byteLength(ansiSequence)) + 1);
    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "printf colored-output",
      },
      tool_response: toolResponse,
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rawBytes?: number;
      skipped?: string;
    };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.rawBytes).toBe(Buffer.byteLength(toolResponse));
    expect(debug.skipped).toBe("response-too-large");
  });

  it("does not fail the hook when its diagnostic directory is unavailable", async () => {
    const home = await createTempDir();
    const codexHomeFile = join(home, "codex-home-file");
    await writeFile(codexHomeFile, "not a directory", "utf8");
    process.env.CODEX_HOME = codexHomeFile;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "git status --short",
      },
      tool_response: " M src/hosts/codex/index.ts\n",
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
  });

  it("keeps native output without an explicit exit status and adds no duplicate context", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;
    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: { command: "find . -type f" },
      tool_response: Array.from({ length: 80 }, (_, index) => `./example-${index}.json`).join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    expect({ code, stdout, stderr }).toEqual({ code: 0, stdout: "", stderr: "" });
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8"));
    expect(debug).toMatchObject({ skipped: "missing-exit-code", rewrote: false, savedChars: 0 });
  });

  it("replaces successful output without rejecting the nested tool call", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      exit_code: 0,
      tool_input: {
        command: "git status",
      },
      tool_response: [
        "On branch pr-65478-security-fix",
        "Your branch and 'origin/pr-65478-security-fix' have diverged,",
        "and have 8 and 642 different commits each, respectively.",
        "",
        "Changes not staged for commit:",
        '  (use "git add <file>..." to update what will be committed)',
        '  (use "git restore <file>..." to discard changes in working directory)',
        "\tmodified:   src/agents/pi-embedded-runner/run/attempt.prompt-helpers.ts",
        "\tmodified:   src/agents/pi-embedded-runner/run/attempt.test.ts",
        ...Array.from({ length: 30 }, (_, index) => `\tmodified:   src/fixture-${index}.ts`),
        "",
        "no changes added to commit",
      ].join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      matchedReducer?: string;
      compaction?: {
        authoritative?: boolean;
        kinds?: string[];
      };
    };

    const response = parseCodexReplacementOutput(stdout);
    const observation = parseCodexObservation(response.stopReason);

    expect(code).toBe(0);
    expect(stderr).toBe("");
    expect(response.continue).toBe(false);
    expect(observation.source).toBe("codex-post-tool-use");
    expect(observation.exitCode).toBe(0);
    expect(observation.authority).toBe("authoritative-omission");
    expect(observation.compactedOutput).toContain("Changes not staged:");
    expect(observation.compactedOutput).toContain("M: src/agents/pi-embedded-runner/run/attempt.prompt-helpers.ts");
    expect(observation.compactedOutput).not.toContain("and have 8 and 642");
    expect(observation).not.toHaveProperty("recoveryReference");
    expect(debug.rewrote).toBe(true);
    expect(debug.matchedReducer).toBe("git/status");
    expect(debug.compaction?.authoritative).toBe(true);
    expect(debug.compaction?.kinds).toContain("rule-line-filter");
  });

  it("leaves machine-readable JSON in the original tool result only", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "custom-tool --emit-json",
      },
      tool_response: JSON.stringify({
        status: "ok",
        files: Array.from({ length: 18 }, (_, index) => ({
          path: `src/file-${index}.ts`,
          changed: true,
        })),
      }, null, 2),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      deliveryMode?: string;
    };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("machine-readable-output");
    expect(debug.deliveryMode).toBe("original-only");
  });

  it("leaves structured JSON stdout with stderr in the original tool result only", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;
    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "custom-tool --emit-json",
      },
      tool_response: {
        stdout: JSON.stringify({
          files: Array.from({ length: 40 }, (_, index) => ({ path: `src/file-${index}.ts` })),
        }),
        stderr: "warning: using cached data",
        exit_code: 0,
      },
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      deliveryMode?: string;
    };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("machine-readable-output");
    expect(debug.deliveryMode).toBe("original-only");
  });

  it("includes a factual recovery reference for authoritative omissions", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      exit_code: 0,
      tool_input: {
        command: "git log --oneline",
      },
      tool_response: Array.from(
        { length: 40 },
        (_, index) => `${(index + 1).toString(16).padStart(7, "a")} feat: commit ${index}`,
      ).join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      compaction?: {
        authoritative?: boolean;
        kinds?: string[];
      };
    };
    const response = parseCodexReplacementOutput(stdout);
    const observation = parseCodexObservation(response.stopReason);

    expect(code).toBe(0);
    expect(stderr).toBe("");
    expect(debug.rewrote).toBe(true);
    expect(debug.compaction?.authoritative).toBe(true);
    expect(observation.source).toBe("codex-post-tool-use");
    expect(observation.exitCode).toBe(0);
    expect(observation.authority).toBe("authoritative-omission");
    expect(observation.recoveryReference).toBeUndefined();
    expect(response.stopReason).not.toContain("need raw?");
  });

  it("applies the Codex inline limit to the serialized observation", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;
    process.env.TOKENJUICE_CODEX_MAX_INLINE_CHARS = "400";

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      exit_code: 0,
      tool_input: {
        command: "git log --oneline",
      },
      tool_response: Array.from(
        { length: 80 },
        (_, index) => `${(index + 1).toString(16).padStart(7, "a")} feat: commit ${index}`,
      ).join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const response = parseCodexReplacementOutput(stdout);
    const context = response.stopReason;
    const observation = parseCodexObservation(context);
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      feedbackTruncated?: boolean;
      rewrote: boolean;
    };

    expect(code).toBe(0);
    expect(stderr).toBe("");
    expect(countTextChars(context!)).toBeLessThanOrEqual(400);
    expect(observation.authority).toBe("authoritative-omission");
    expect(observation.compactedOutput).toContain("compacted observation truncated");
    expect(observation.recoveryReference).toBeUndefined();
    expect(debug.rewrote).toBe(true);
    expect(debug.feedbackTruncated).toBe(true);
  });

  it("preserves the original output when a no-omit observation cannot fit", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;
    process.env.TOKENJUICE_CODEX_MAX_INLINE_CHARS = "400";
    process.env.TOKENJUICE_NO_OMISSION = "1";

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      exit_code: 0,
      tool_input: {
        command: "git log --oneline",
      },
      tool_response: Array.from(
        { length: 80 },
        (_, index) => `${(index + 1).toString(16).padStart(7, "a")} feat: commit ${index}`,
      ).join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
    };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("no-compaction");
  });

  it("keeps the original output when the installed hook explicitly enables no-omit", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      exit_code: 0,
      tool_name: "Bash",
      tool_input: {
        command: "git log --oneline",
      },
      tool_response: Array.from(
        { length: 40 },
        (_, index) => `${(index + 1).toString(16).padStart(7, "a")} feat: commit ${index}`,
      ).join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(
      () => runCodexPostToolUseHook(payload, { noOmit: true }),
    );
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      noOmit?: boolean;
      rewrote: boolean;
      skipped?: string;
    };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.noOmit).toBe(true);
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("no-compaction");
  });

  it("compacts output when the explicit test policy overrides the no-omit environment", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;
    process.env.TOKENJUICE_NO_OMISSION = "1";

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      exit_code: 0,
      tool_name: "Bash",
      tool_input: { command: "git log --oneline" },
      tool_response: Array.from(
        { length: 40 },
        (_, index) => `${(index + 1).toString(16).padStart(7, "a")} feat: commit ${index}`,
      ).join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(
      () => runCodexPostToolUseHook(payload, { allowOmit: true }),
    );
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      noOmit?: boolean;
      rewrote: boolean;
    };

    expect(code).toBe(0);
    expect(stderr).toBe("");
    expect(stdout).toContain("lines omitted");
    expect(debug.noOmit).toBe(false);
    expect(debug.rewrote).toBe(true);
  });

  it("rejects conflicting omission policies through the public runtime API", async () => {
    await expect(runCodexPostToolUseHook("{}", {
      noOmit: true,
      allowOmit: true,
    })).rejects.toThrow("noOmit and allowOmit policies cannot be enabled together");
  });

  it("skips rewriting generic fallback output for compound shell diagnostics", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      exit_code: 0,
      tool_name: "Bash",
      tool_input: {
        command: "printf 'cwd: '; pwd; printf 'repo: '; git rev-parse --show-toplevel; git status --short --branch",
      },
      tool_response: Array.from({ length: 18 }, (_, index) => {
        if (index === 0) {
          return "cwd: /workspace/openclaw";
        }
        if (index === 1) {
          return "repo: /workspace/openclaw";
        }
        return `worktree /workspace/openclaw/.worktrees/pr-${66200 + index}`;
      }).join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      matchedReducer?: string;
    };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("generic-compound-command");
    expect(debug.matchedReducer).toBe("generic/fallback");
  });

  it("skips rewriting weak generic fallback compaction", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      exit_code: 0,
      tool_name: "Bash",
      tool_input: {
        command: "custom-tool --emit-lines",
      },
      tool_response: Array.from({ length: 18 }, (_, index) => `line ${index + 1} ${"x".repeat(24)}`).join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      matchedReducer?: string;
    };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("generic-weak-compaction");
    expect(debug.matchedReducer).toBe("generic/fallback");
  });

  it("skips rewriting low-savings compaction even for non-generic reducers", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      exit_code: 0,
      tool_name: "Bash",
      tool_input: {
        command: "git status --short",
      },
      tool_response: " M src/hosts/codex/index.ts\n",
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      matchedReducer?: string;
      rawChars?: number;
      reducedChars?: number;
      savedChars?: number;
      ratio?: number;
    };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("no-compaction");
    expect(debug.matchedReducer).toBe("git/status");
    expect(debug.rawChars).toBe(28);
    expect(debug.reducedChars).toBe(28);
    expect(debug.savedChars).toBe(0);
    expect(debug.ratio).toBe(1);
  });

  it("auto-rewrites large repository inventory commands", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      exit_code: 0,
      tool_name: "Bash",
      tool_input: {
        command: "find src/rules -maxdepth 2 -type f | head -n 40",
      },
      tool_response: Array.from({ length: 40 }, (_, index) => `src/rules/example-${index + 1}.json`).join("\n"),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      matchedReducer?: string;
      rawChars?: number;
      reducedChars?: number;
      savedChars?: number;
      ratio?: number;
      compaction?: {
        authoritative?: boolean;
        kinds?: string[];
      };
    };

    const response = parseCodexReplacementOutput(stdout);
    const observation = parseCodexObservation(response.stopReason);

    expect(code).toBe(0);
    expect(stderr).toBe("");
    expect(response.continue).toBe(false);
    expect(observation.compactedOutput).toContain("40 matches");
    expect(observation.compactedOutput).toContain("src/rules/example-1.json");
    expect(debug.rewrote).toBe(true);
    expect(debug.skipped).toBeUndefined();
    expect(debug.matchedReducer).toBe("filesystem/find");
    expect(debug.compaction?.authoritative).toBe(true);
    expect(debug.rawChars).toBeGreaterThan(0);
    expect(debug.reducedChars).toBeLessThan(debug.rawChars!);
    expect(debug.savedChars).toBeGreaterThan(0);
    expect(debug.ratio).toBeLessThan(1);
    expect(observation.authority).toBe("authoritative-omission");
    expect(observation.recoveryReference).toBeUndefined();
  });

  it("skips auto-rewrite for file-content inspection commands", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "cat src/core/reduce.ts",
      },
      tool_response: [
        "import { loadRules } from \"./rules.js\";",
        "throw new AssertionError();",
        "export function reduceExecution() {}",
      ].join("\n"),
    });

    const { code, output } = await captureStdout(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      matchedReducer?: string;
      rawChars?: number;
      reducedChars?: number;
    };

    expect(code).toBe(0);
    expect(output).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("file-content-inspection-command");
    expect(debug.matchedReducer).toBeUndefined();
    expect(debug.rawChars).toBeGreaterThan(0);
    expect(debug.reducedChars).toBe(debug.rawChars);
    expect(debug.savedChars).toBe(0);
    expect(debug.ratio).toBe(1);
  });

  it("skips auto-rewrite for git blob inspections piped through line filters", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "git show HEAD:src/core/reduce.ts | sed -n '1,40p'",
      },
      tool_response: [
        "import { loadRules } from \"./rules.js\";",
        "throw new AssertionError();",
        "export function reduceExecution() {}",
      ].join("\n"),
    });

    const { code, output } = await captureStdout(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      matchedReducer?: string;
      rawChars?: number;
      reducedChars?: number;
    };

    expect(code).toBe(0);
    expect(output).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("file-content-inspection-command");
    expect(debug.matchedReducer).toBeUndefined();
    expect(debug.rawChars).toBeGreaterThan(0);
    expect(debug.reducedChars).toBe(debug.rawChars);
    expect(debug.savedChars).toBe(0);
    expect(debug.ratio).toBe(1);
  });

  it("keeps unsafe inventory pipelines unmodified", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "find src -type f | xargs wc -l",
      },
      tool_response: [
        "  120 src/hosts/codex/index.ts",
        "   42 src/core/command.ts",
        "  162 total",
      ].join("\n"),
    });

    const { code, output } = await captureStdout(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      matchedReducer?: string;
      rawChars?: number;
      reducedChars?: number;
    };

    expect(code).toBe(0);
    expect(output).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("unsafe-inventory-pipeline");
    expect(debug.matchedReducer).toBeUndefined();
    expect(debug.rawChars).toBeGreaterThan(0);
    expect(debug.reducedChars).toBe(debug.rawChars);
  });

  it("preserves nonzero failures in the original result without lossy context", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "rg --files missing-dir",
      },
      tool_response: {
        output: Array.from({ length: 40 }, (_, index) => `rg: missing-dir/file-${index + 1}: No such file`).join("\n"),
        exit_code: 2,
      },
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      exitCode?: number;
      skipped?: string;
      deliveryMode?: string;
    };
    expect(debug.exitCode).toBe(2);
    expect(debug.skipped).toBe("nonzero-exit-evidence");
    expect(debug.deliveryMode).toBe("original-only");
  });

  it("decodes JSON-string response envelopes and preserves stdout, stderr, and status", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;
    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: { command: "pnpm test" },
      tool_response: JSON.stringify({
        stdout: "build setup succeeded",
        stderr: "FAIL expected A received B",
        exit_code: 23,
      }),
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debugText = await readFile(join(home, "tokenjuice-hook.last.json"), "utf8");
    const debug = JSON.parse(debugText) as { exitCode?: number; rawChars?: number; skipped?: string };

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
    expect(debug.exitCode).toBe(23);
    expect(debug.skipped).toBe("nonzero-exit-evidence");
    expect(debug.rawChars).toBe(countTextChars("[stdout]\nbuild setup succeeded\n[stderr]\nFAIL expected A received B"));
  });

  it.each([
    ["instruction-file-output", "cat AGENTS.md", "# rule\ncritical instruction\n"],
    ["instruction-file-output", "type C:\\repo\\AGENTS.md", "# rule\ncritical instruction\n"],
    ["instruction-file-output", "type \"C:\\repo\\AGENTS.md\"", "# rule\ncritical instruction\n"],
    ["instruction-file-output", "Get-Content .\\SKILL.md", "# skill\ncritical instruction\n"],
    [
      "schema-output",
      "sqlite3 -readonly example.sqlite '.schema'",
      "CREATE TABLE t (first TEXT, middle TEXT CHECK (length(middle) > 2), last TEXT);\n",
    ],
    ["schema-output", "psql app -c '\\d+'", "Table \"public.accounts\"\n Column | Type | Nullable\n"],
  ])("keeps %s out of lossy additional context", async (reason, command, toolResponse) => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;
    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: { command },
      tool_response: toolResponse,
    });

    const { stdout } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      skipped?: string;
    };

    expect(stdout).toBe("");
    expect(debug.skipped).toBe(reason);
  });

  it("stores critical evidence unchanged when raw retention is enabled", async () => {
    const home = await createTempDir();
    const artifactDir = await createTempDir();
    process.env.CODEX_HOME = home;
    process.env.TOKENJUICE_ARTIFACT_DIR = artifactDir;
    process.env.TOKENJUICE_CODEX_STORE = "1";
    process.env.TOKENJUICE_STATS = "off";
    const toolResponse = "{\"status\":\"failed\",\"detail\":\"critical evidence\"}";
    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: { command: "custom-tool status --json" },
      tool_response: toolResponse,
    });

    const { code, stdout } = await captureStdio(() => runCodexPostToolUseHook(payload));
    const artifacts = await listArtifacts(artifactDir);
    const metadata = await listArtifactMetadata(artifactDir);

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(artifacts).toHaveLength(1);
    expect(metadata).toEqual([]);
    const stored = await readFile(artifacts[0]!.path, "utf8");
    expect(stored).toBe(toolResponse);
  });

  it("fails open when critical-evidence raw retention cannot be written", async () => {
    const home = await createTempDir();
    const blockedArtifactDir = join(await createTempDir(), "artifact-dir-is-a-file");
    process.env.CODEX_HOME = home;
    process.env.TOKENJUICE_ARTIFACT_DIR = blockedArtifactDir;
    process.env.TOKENJUICE_CODEX_STORE = "1";
    await writeFile(blockedArtifactDir, "not a directory", "utf8");
    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: { command: "custom-tool status --json" },
      tool_response: "{\"status\":\"failed\"}",
    });

    const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));

    expect(code).toBe(0);
    expect(stdout).toBe("");
    expect(stderr).toBe("");
  });

  it.each([
    "tokenjuice wrap --raw -- bash -lc 'git show HEAD --stat'",
    "node '/workspace/local build/dist/cli/main.js' wrap --full -- git show HEAD --stat",
  ])("honors raw output without re-compacting it for %s", async (command) => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command,
      },
      tool_response: [
        "commit abcdef",
        "Author: Example",
        "",
        " README.md | 10 +++++-----",
        " src/hosts/codex/index.ts | 12 +++++++-----",
      ].join("\n"),
    });

    const { code, output } = await captureStdout(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      matchedReducer?: string;
      rawChars?: number;
      reducedChars?: number;
      savedChars?: number;
      ratio?: number;
    };

    expect(code).toBe(0);
    expect(output).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("explicit-raw-bypass");
    expect(debug.matchedReducer).toBeUndefined();
    expect(debug.rawChars).toBeGreaterThan(0);
    expect(debug.reducedChars).toBe(debug.rawChars);
    expect(debug.savedChars).toBe(0);
    expect(debug.ratio).toBe(1);
  });

  it("keeps raw bypasses fail-open when optional stats cannot be written", async () => {
    const home = await createTempDir();
    const blockedArtifactDir = join(home, "artifact-dir-is-a-file");
    const originalArtifactDir = process.env.TOKENJUICE_ARTIFACT_DIR;
    process.env.CODEX_HOME = home;
    process.env.TOKENJUICE_ARTIFACT_DIR = blockedArtifactDir;
    await writeFile(blockedArtifactDir, "not a directory", "utf8");

    try {
      const payload = JSON.stringify({
        hook_event_name: "PostToolUse",
        tool_name: "Bash",
        tool_input: {
          command: "tokenjuice wrap --raw -- bash -lc 'git show HEAD --stat'",
        },
        tool_response: "commit abcdef\n README.md | 1 +\n",
      });

      const { code, stdout, stderr } = await captureStdio(() => runCodexPostToolUseHook(payload));
      const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
        rewrote: boolean;
        skipped?: string;
      };

      expect(code).toBe(0);
      expect(stdout).toBe("");
      expect(stderr).toBe("");
      expect(debug.rewrote).toBe(false);
      expect(debug.skipped).toBe("explicit-raw-bypass");
    } finally {
      if (originalArtifactDir === undefined) {
        delete process.env.TOKENJUICE_ARTIFACT_DIR;
      } else {
        process.env.TOKENJUICE_ARTIFACT_DIR = originalArtifactDir;
      }
    }
  });

  it("honors absolute tokenjuice raw bypass commands without re-compacting them", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "/opt/homebrew/bin/tokenjuice wrap --raw -- bash -lc 'git show HEAD --stat'",
      },
      tool_response: [
        "commit abcdef",
        "Author: Example",
        "",
        " README.md | 10 +++++-----",
        " src/hosts/codex/index.ts | 12 +++++++-----",
      ].join("\n"),
    });

    const { code, output } = await captureStdout(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
      matchedReducer?: string;
      rawChars?: number;
      reducedChars?: number;
      savedChars?: number;
      ratio?: number;
    };

    expect(code).toBe(0);
    expect(output).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("explicit-raw-bypass");
    expect(debug.matchedReducer).toBeUndefined();
    expect(debug.rawChars).toBeGreaterThan(0);
    expect(debug.reducedChars).toBe(debug.rawChars);
    expect(debug.savedChars).toBe(0);
    expect(debug.ratio).toBe(1);
  });

  it("honors tokenjuice raw bypass commands with leading cd prefixes", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "cd /data/code/lighthouse/helper && tokenjuice wrap --raw -- python scripts/query_cls_log.py --limit 500",
      },
      tool_response: Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join("\n"),
    });

    const { code, output } = await captureStdout(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
    };

    expect(code).toBe(0);
    expect(output).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("explicit-raw-bypass");
  });

  it("records metadata-only stats for immediate skip paths", async () => {
    const home = await createTempDir();
    const artifactDir = await createTempDir();
    process.env.TOKENJUICE_ARTIFACT_DIR = artifactDir;
    process.env.CODEX_HOME = home;
    process.env.HOME = home;

    expect(artifactDir).toBeTruthy();
    const command = "tokenjuice wrap --raw -- printf 'ok\\n'";
    const metadataBefore = await listArtifactMetadata();
    const matchingBefore = metadataBefore.filter((entry) => entry.metadata.commandFamily === "tokenjuice");

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command,
      },
      tool_response: "ok\n",
    });

    const { code, output } = await captureStdout(() => runCodexPostToolUseHook(payload));
    const debug = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      rewrote: boolean;
      skipped?: string;
    };
    const metadata = await listArtifactMetadata();
    const matchingMetadata = metadata.filter((entry) => entry.metadata.commandFamily === "tokenjuice");
    const newMetadata = matchingMetadata.find((entry) => !matchingBefore.some((before) => before.id === entry.id));

    expect(code).toBe(0);
    expect(output).toBe("");
    expect(debug.rewrote).toBe(false);
    expect(debug.skipped).toBe("explicit-raw-bypass");
    expect(matchingMetadata).toHaveLength(matchingBefore.length + 1);
    expect(newMetadata?.metadata.command).toBeUndefined();
    expect(newMetadata?.metadata.commandDigest).toBeUndefined();
    expect(newMetadata?.metadata.rawChars).toBeGreaterThan(0);
    expect(newMetadata?.metadata.reducedChars).toBe(newMetadata?.metadata.rawChars);
    expect(newMetadata?.metadata.ratio).toBe(1);
    expect(newMetadata?.path).toBeUndefined();
    expect(resolve(newMetadata!.metadataPath).startsWith(resolve(artifactDir!))).toBe(true);
    expect(existsSync(join(home, ".tokenjuice", "artifacts"))).toBe(false);
  });

  it("creates no telemetry when statistics are disabled", async () => {
    const home = await createTempDir();
    const artifactDir = await createTempDir();
    process.env.CODEX_HOME = home;
    process.env.TOKENJUICE_ARTIFACT_DIR = artifactDir;
    process.env.TOKENJUICE_STATS = "off";
    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: { command: "git status --short" },
      tool_response: " M src/index.ts\n",
    });

    const { code } = await captureStdio(() => runCodexPostToolUseHook(payload));

    expect(code).toBe(0);
    expect(existsSync(join(home, "tokenjuice-hook.last.json"))).toBe(false);
    expect(existsSync(join(home, "tokenjuice-hook.history-v1"))).toBe(false);
    expect(existsSync(join(artifactDir, "metadata-v1"))).toBe(false);
  });

  it("writes bounded hook history segments alongside the last snapshot", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const firstPayload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "sed -n '1,40p' src/hosts/codex/index.ts",
      },
      tool_response: [
        "function example() {",
        "  throw new AssertionError();",
        "}",
      ].join("\n"),
    });
    const secondPayload = JSON.stringify({
      hook_event_name: "PostToolUse",
      exit_code: 0,
      tool_name: "Bash",
      tool_input: {
        command: "git status --short",
      },
      tool_response: " M src/hosts/codex/index.ts\n",
    });

    await captureStdout(() => runCodexPostToolUseHook(firstPayload));
    await captureStdout(() => runCodexPostToolUseHook(secondPayload));

    const last = JSON.parse(await readFile(join(home, "tokenjuice-hook.last.json"), "utf8")) as {
      timestamp?: string;
      commandFamily?: string;
      tokenjuiceVersion?: string;
      hookCommandPath?: string;
    };
    const history = await readHookHistory(home) as Array<{
      timestamp?: string;
      commandFamily?: string;
      commandDigest?: string;
      skipped?: string;
      rewrote?: boolean;
      tokenjuiceVersion?: string;
      hookCommandPath?: string;
      savedChars?: number;
      ratio?: number;
      matchedReducer?: string;
    }>;
    const sedEntry = history.find((entry) => entry.commandFamily === "sed");
    const gitEntry = history.find((entry) => entry.commandFamily === "git");

    expect(last.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(last.commandFamily).toBe("git");
    expect(last).not.toHaveProperty("command");
    expect(last).toEqual(gitEntry);
    expect(last.tokenjuiceVersion).toBe(PACKAGE_VERSION);
    expect(typeof last.hookCommandPath).toBe("string");
    expect(last.hookCommandPath).not.toBe("");
    expect(history).toHaveLength(2);
    expect(history.map((entry) => entry.commandFamily).sort()).toEqual(["git", "sed"]);
    expect(history.every((entry) => entry.commandDigest === undefined)).toBe(true);
    expect(sedEntry?.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(sedEntry?.skipped).toBe("file-content-inspection-command");
    expect(sedEntry?.tokenjuiceVersion).toBe(PACKAGE_VERSION);
    expect(sedEntry?.savedChars).toBe(0);
    expect(sedEntry?.ratio).toBe(1);
    expect(sedEntry?.matchedReducer).toBeUndefined();
    expect(gitEntry?.rewrote).toBe(false);
    expect(gitEntry?.skipped).toBe("no-compaction");
    expect(gitEntry?.savedChars).toBe(0);
  });

  it("leaves legacy malformed history untouched and starts bounded segments", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;

    const validHistoryLine = JSON.stringify({
      timestamp: "2026-04-23T00:00:00.000Z",
      command: "git status --short",
      rewrote: false,
    });
    await writeFile(
      join(home, "tokenjuice-hook.history.jsonl"),
      `${validHistoryLine}\nnot-json\n{"truncated":true\n`,
      "utf8",
    );

    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: "sed -n '1,40p' src/hosts/codex/index.ts",
      },
      tool_response: [
        "function example() {",
        "  throw new AssertionError();",
        "}",
      ].join("\n"),
    });

    await captureStdout(() => runCodexPostToolUseHook(payload));

    expect(await readFile(join(home, "tokenjuice-hook.history.jsonl"), "utf8"))
      .toBe(`${validHistoryLine}\nnot-json\n{"truncated":true\n`);
    const history = await readHookHistory(home);
    expect(history).toHaveLength(1);
    expect(history[0]?.commandFamily).toBe("sed");
    expect(history[0]?.skipped).toBe("file-content-inspection-command");
  });

  it("omits environment values and wrapper paths from both hook logs", async () => {
    const home = await createTempDir();
    process.env.CODEX_HOME = home;
    const secret = "TOP_SECRET_VALUE";
    const privatePath = "/private/worktree";
    const payload = JSON.stringify({
      hook_event_name: "PostToolUse",
      tool_name: "Bash",
      tool_input: {
        command: `cd ${privatePath} && API_TOKEN=${secret} sed -n '1p' README.md`,
      },
      tool_response: "README",
    });

    await runCodexPostToolUseHook(payload);

    const history = await readHookHistory(home);
    const historyDir = join(home, "tokenjuice-hook.history-v1");
    const historyText = (
      await Promise.all((await readdir(historyDir)).map((name) => readFile(join(historyDir, name), "utf8")))
    ).join("\n");
    expect(history).toHaveLength(1);
    expect(history[0]?.commandFamily).toBe("sed");
    const lastText = await readFile(join(home, "tokenjuice-hook.last.json"), "utf8");
    expect(JSON.parse(lastText)).toEqual(history[0]);
    expect(historyText).not.toContain(secret);
    expect(historyText).not.toContain(privatePath);
    expect(historyText).not.toContain("API_TOKEN");
  });
});
