import { mkdir, mkdtemp, readFile, realpath, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import packageJson from "../../../package.json" with { type: "json" };
import { doctorClineHook, installClineHook } from "../../../src/hosts/cline/index.js";
import { doctorCodelyCliHook, installCodelyCliHook } from "../../../src/hosts/codely-cli/index.js";
import { doctorCopilotAgentHook, installCopilotAgentHook } from "../../../src/hosts/copilot-agent/index.js";
import { doctorCopilotCliHook, installCopilotCliHook } from "../../../src/hosts/copilot-cli/index.js";
import { doctorDroidHook, installDroidHook } from "../../../src/hosts/droid/index.js";
import { doctorGeminiCliHook, installGeminiCliHook } from "../../../src/hosts/gemini-cli/index.js";
import { doctorQwenCodeHook, installQwenCodeHook } from "../../../src/hosts/qwen-code/index.js";
import { doctorQoderHook, installQoderHook } from "../../../src/hosts/qoder/hook-install.js";
import { doctorSnowCliHook, installSnowCliHook } from "../../../src/hosts/snow-cli/index.js";
import { doctorClaudeCodeHook, installClaudeCodeHook } from "../../../src/hosts/claude-code/index.js";
import { doctorCodeBuddyHook, installCodeBuddyHook } from "../../../src/hosts/codebuddy/index.js";
import { doctorCursorHook, installCursorHook } from "../../../src/hosts/cursor/index.js";
import { doctorDevinHook, installDevinHook } from "../../../src/hosts/devin/index.js";
import { doctorVscodeCopilotHook, installVscodeCopilotHook } from "../../../src/hosts/vscode-copilot/index.js";
import { doctorEmpryoHook, installEmpryoHook } from "../../../src/hosts/empryo/index.js";
import { doctorZCodeHook, installZCodeHook } from "../../../src/hosts/zcode/index.js";
import { shellQuote } from "../../../src/hosts/shared/hook-command.js";
import { hasHomebrewTokenjuicePin, inspectTokenjuiceHookCommand } from "../../../src/hosts/shared/hook-command-doctor.js";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "tokenjuice-hook-command-doctor-test-"));
  tempDirs.push(dir);
  return dir;
}

describe("pre-tool launcher versions", () => {
  afterEach(() => { vi.unstubAllEnvs(); });

  it.skipIf(process.platform === "win32").each([
    ["Claude Code", installClaudeCodeHook, doctorClaudeCodeHook],
    ["CodeBuddy", installCodeBuddyHook, doctorCodeBuddyHook],
    ["Cursor", installCursorHook, doctorCursorHook],
    ["Devin", installDevinHook, doctorDevinHook],
    ["vscode-copilot", installVscodeCopilotHook, doctorVscodeCopilotHook],
    ["Empryo", installEmpryoHook, doctorEmpryoHook],
    ["ZCode", installZCodeHook, doctorZCodeHook],
  ] as const)("%s checks both the hook and its wrap launcher", async (label, install, doctor) => {
    const home = await createTempDir();
    vi.stubEnv("HOME", home);
    vi.stubEnv("USERPROFILE", home);
    const config = join(home, "hooks.json");
    async function makeCli(dir: string, version: string): Promise<string> {
      const root = join(home, dir);
      const bin = join(root, "dist", "cli");
      await mkdir(bin, { recursive: true });
      await writeFile(join(root, "package.json"), JSON.stringify({ name: "tokenjuice", version }));
      const cli = join(bin, "main.js");
      await writeFile(cli, "throw new Error('do not execute');\n");
      return cli;
    }
    const old = await makeCli("old prefix", "0.0.1");
    const current = await makeCli("current", packageJson.version);
    const stale = { projectDir: home, local: true, binaryPath: old };
    await install(config, stale);
    const first = await doctor(config, stale);
    expect(first.detectedCommand).toBe(first.expectedCommand);
    expect(first.status).toBe("warn");
    expect(first.issues).toEqual([
      `configured ${label} hook launcher resolves to tokenjuice 0.0.1, but this tokenjuice is ${packageJson.version}`,
    ]);

    const options = { projectDir: home, local: true, binaryPath: current };
    await install(config, options);
    const same = await doctor(config, options);
    expect(same.status).toBe("ok");
    const text = await readFile(config, "utf8");
    const command = same.expectedCommand.replace(/--wrap-launcher .+$/u, `--wrap-launcher ${shellQuote(old)}`);
    const changed = text.replace(JSON.stringify(same.expectedCommand), JSON.stringify(command));
    await writeFile(config, changed);
    const split = await doctor(config, options);
    expect(split.status).toBe("warn");
    expect(split.issues).toContain(
      `configured ${label} wrap launcher resolves to tokenjuice 0.0.1, but this tokenjuice is ${packageJson.version}`,
    );
    expect(await readFile(config, "utf8")).toBe(changed);
  });
});

describe("shared hook version warnings", () => {
  afterEach(() => { vi.unstubAllEnvs(); });

  it.skipIf(process.platform === "win32").each([
    ["Cline", installClineHook, doctorClineHook],
    ["Codely CLI", installCodelyCliHook, doctorCodelyCliHook],
    ["copilot-agent", installCopilotAgentHook, doctorCopilotAgentHook],
    ["copilot-cli", installCopilotCliHook, doctorCopilotCliHook],
    ["Droid", installDroidHook, doctorDroidHook],
    ["Gemini CLI", installGeminiCliHook, doctorGeminiCliHook],
    ["Qwen Code", installQwenCodeHook, doctorQwenCodeHook],
    ["Qoder CLI", installQoderHook, doctorQoderHook],
    ["Snow CLI", installSnowCliHook, doctorSnowCliHook],
  ] as const)("%s distinguishes an older package from a missing CLI", async (label, install, doctor) => {
    const home = await createTempDir();
    vi.stubEnv("HOME", home);
    vi.stubEnv("USERPROFILE", home);
    vi.stubEnv("FACTORY_HOME", join(home, ".factory"));
    const path = join(home, "hooks", "PreToolUse");
    const bin = join(home, "dist", "cli");
    const cli = join(bin, "main.js");
    await mkdir(bin, { recursive: true });
    await writeFile(cli, "throw new Error('do not execute');\n");
    await writeFile(join(home, "package.json"), JSON.stringify({ name: "tokenjuice", version: "0.0.1" }));
    const options = { projectDir: home, local: true, binaryPath: cli };
    await install(path, options);
    const original = await readFile(path);
    const report = await doctor(path, options);
    expect(report.status).toBe("warn");
    expect(report.checkedPaths).toContain(cli);
    expect(report.missingPaths).toEqual([]);
    expect(report.issues).toEqual([
      `configured ${label} hook launcher resolves to tokenjuice 0.0.1, but this tokenjuice is ${packageJson.version}`,
    ]);

    await writeFile(join(home, "package.json"), JSON.stringify({ name: "tokenjuice", version: packageJson.version }));
    expect((await doctor(path, options)).status).toBe("ok");
    await rm(cli);
    const broken = await doctor(path, options);
    expect(broken.status).toBe("broken");
    expect(broken.missingPaths).toEqual([cli]);
    expect(await readFile(path)).toEqual(original);
  });
});

describe("hasHomebrewTokenjuicePin", () => {
  it("checks the configured launcher and the explicit wrap launcher", () => {
    const main = "'/example tools/Cellar/tokenjuice/0.8.5/libexec/dist/cli/main.js'";
    const node = "/opt/homebrew/Cellar/node/26.0.0/bin/node";
    const stable = "/opt/homebrew/bin/tokenjuice";
    expect(hasHomebrewTokenjuicePin(`${node} ${main} codex-post-tool-use`)).toBe(true);
    expect(hasHomebrewTokenjuicePin(`${stable} claude-code-pre-tool-use --wrap-launcher ${main}`)).toBe(true);
    expect(hasHomebrewTokenjuicePin(`${node} ${stable} codex-post-tool-use`)).toBe(false);
    expect(hasHomebrewTokenjuicePin(`${stable} other --label ${main}`)).toBe(false);
  });
});

describe("inspectTokenjuiceHookCommand", () => {
  it("requires an executable wrap launcher unless Node runs the JavaScript file", async () => {
    const home = await createTempDir();
    const script = join(home, "main.js");
    const launcher = join(home, "tokenjuice");
    await writeFile(script, "process.exit(1);\n", { mode: 0o644 });
    await symlink(script, launcher);
    const inspect = (wrap: string) => inspectTokenjuiceHookCommand({
      command: `"${process.execPath}" "${launcher}" claude-code-pre-tool-use --wrap-launcher "${wrap}"`,
    });
    expect((await inspect(launcher)).nonExecutablePaths).toEqual([launcher]);
    expect((await inspect(script)).nonExecutablePaths).toEqual([]);
    const directory = join(home, "directory.js");
    await mkdir(directory);
    expect((await inspect(directory)).nonExecutablePaths).toEqual([directory]);
  });

  it("rejects JavaScript directories and applies the permission exemption only to Node-invoked files", async () => {
    const home = await createTempDir();
    const directory = join(home, "main.js");
    const link = join(home, "tokenjuice");
    const nodeDirectory = join(home, "node.js");
    await mkdir(directory);
    await mkdir(nodeDirectory);
    await symlink(directory, link, "dir");
    for (const launcher of [directory, link]) {
      const report = await inspectTokenjuiceHookCommand({ command: `${process.execPath} ${launcher} codex-post-tool-use` });
      expect(report.nonExecutablePaths).toEqual([launcher]);
    }
    const runtime = await inspectTokenjuiceHookCommand({ command: `${nodeDirectory} ${directory} codex-post-tool-use` });
    expect(runtime.nonExecutablePaths).toEqual([nodeDirectory]);
    await rm(directory, { recursive: true });
    await writeFile(directory, "console.log('fixture');\n", { mode: 0o644 });
    expect((await inspectTokenjuiceHookCommand({ command: `${directory} codex-post-tool-use` })).nonExecutablePaths).toEqual([directory]);
    expect((await inspectTokenjuiceHookCommand({ command: `${process.execPath} ${directory} codex-post-tool-use` })).nonExecutablePaths).toEqual([]);
  });

  it("accepts Node-invoked .js symlinks to regular scripts with other suffixes", async () => {
    const home = await createTempDir();
    for (const name of ["main.cjs", "script"]) {
      const target = join(home, name);
      const launcher = join(home, `${name}.js`);
      await writeFile(target, "console.log('fixture');\n", { mode: 0o644 });
      await symlink(target, launcher);
      const report = await inspectTokenjuiceHookCommand({ command: `${process.execPath} ${launcher} codex-post-tool-use` });
      expect(report.nonExecutablePaths).toEqual([]);
    }
  });

  it("only uses bounded Tokenjuice manifests beside the packaged CLI", async () => {
    const home = await createTempDir();
    const bin = join(home, "dist", "cli");
    const manifest = join(home, "package.json");
    await mkdir(bin, { recursive: true });
    await writeFile(join(bin, "main.js"), "");
    await writeFile(join(bin, "other.js"), "");
    const inspect = async (entry = "main.js") => (await inspectTokenjuiceHookCommand({
      command: `"${process.execPath}" "${join(bin, entry)}" codex-post-tool-use`,
      expectedPackageVersion: "0.12.0",
    })).packageVersionMismatch;
    expect(await inspect()).toBeUndefined();
    for (const text of [
      "{",
      JSON.stringify({ name: "other", version: "0.8.5" }),
      JSON.stringify({ name: "tokenjuice", version: 1 }),
      JSON.stringify({ name: "tokenjuice", version: "1.2.3\nother output" }),
      JSON.stringify({ name: "tokenjuice", version: "0.8.5", data: "x".repeat(65536) }),
    ]) {
      await writeFile(manifest, text);
      expect(await inspect()).toBeUndefined();
    }
    await writeFile(manifest, JSON.stringify({ name: "tokenjuice", version: "0.8.5-rc.1" }));
    expect(await inspect("other.js")).toBeUndefined();
    expect(await inspect()).toMatchObject({ resolvedVersion: "0.8.5-rc.1" });
  });

  it("reports runtime and Homebrew package-version drift without executing the hook", async () => {
    const home = await createTempDir();
    const configuredNodePath = join(home, "old", "bin", "node");
    const expectedNodePath = join(home, "current", "bin", "node");
    const binDir = join(home, "opt", "homebrew", "bin");
    const cellarDir = join(home, "opt", "homebrew", "Cellar", "tokenjuice", "0.7.0", "bin");
    const launcherPath = join(binDir, "tokenjuice");
    const resolvedLauncherPath = join(cellarDir, "tokenjuice");

    await mkdir(binDir, { recursive: true });
    await mkdir(cellarDir, { recursive: true });
    await mkdir(join(home, "old", "bin"), { recursive: true });
    await mkdir(join(home, "current", "bin"), { recursive: true });
    await writeFile(configuredNodePath, "#!/usr/bin/env bash\nexit 91\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(expectedNodePath, "#!/usr/bin/env bash\nexit 92\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(resolvedLauncherPath, "#!/usr/bin/env bash\nexit 93\n", { encoding: "utf8", mode: 0o755 });
    await symlink(resolvedLauncherPath, launcherPath);

    const report = await inspectTokenjuiceHookCommand({
      command: `${configuredNodePath} ${launcherPath} codex-post-tool-use`,
      expectedNodePath,
      expectedPackageVersion: "0.8.1",
    });

    expect(report.missingPaths).toEqual([]);
    expect(report.nonExecutablePaths).toEqual([]);
    expect(report.runtimeMismatch).toEqual({
      configuredPath: configuredNodePath,
      expectedPath: expectedNodePath,
    });
    expect(report.packageVersionMismatch).toEqual({
      launcherPath,
      resolvedPath: await realpath(resolvedLauncherPath),
      resolvedVersion: "0.7.0",
      expectedVersion: "0.8.1",
    });

    const relativePath = relative(process.cwd(), launcherPath);
    const relativeReport = await inspectTokenjuiceHookCommand({
      command: `"${relativePath}" codex-post-tool-use`,
      expectedPackageVersion: "0.8.1",
    });
    expect(relativeReport.packageVersionMismatch?.resolvedVersion).toBe("0.7.0");
  });

  it("distinguishes missing paths from present non-executable launchers", async () => {
    const home = await createTempDir();
    const launcherPath = join(home, "tokenjuice");
    const missingNodePath = join(home, "node");
    await writeFile(launcherPath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o644 });

    const report = await inspectTokenjuiceHookCommand({
      command: `${missingNodePath} ${launcherPath} codex-post-tool-use`,
      expectedNodePath: missingNodePath,
    });

    expect(report.missingPaths).toEqual([missingNodePath]);
    expect(report.nonExecutablePaths).toEqual([launcherPath]);
  });

  it("does not require execute permission for a Node-invoked JavaScript launcher", async () => {
    const home = await createTempDir();
    const nodePath = join(home, "bin", "node");
    const launcherPath = join(home, "bin", "tokenjuice");
    const scriptPath = join(home, "lib", "tokenjuice", "dist", "cli", "main.js");

    await mkdir(join(home, "bin"), { recursive: true });
    await mkdir(join(home, "lib", "tokenjuice", "dist", "cli"), { recursive: true });
    await writeFile(nodePath, "#!/usr/bin/env bash\nexit 0\n", { encoding: "utf8", mode: 0o755 });
    await writeFile(scriptPath, "console.log('tokenjuice');\n", { encoding: "utf8", mode: 0o644 });
    await symlink(scriptPath, launcherPath);

    const report = await inspectTokenjuiceHookCommand({
      command: `${nodePath} ${launcherPath} codex-post-tool-use`,
      expectedNodePath: nodePath,
    });

    expect(report.missingPaths).toEqual([]);
    expect(report.nonExecutablePaths).toEqual([]);
  });
});
