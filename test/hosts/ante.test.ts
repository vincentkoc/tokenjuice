import { mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { doctorAnteInstructions, installAnteInstructions, uninstallAnteInstructions } from "../../src/index.js";
import * as projectRoot from "../../src/hosts/shared/project-root.js";

const dirs: string[] = [];
const originalCwd = process.cwd();
afterEach(async () => {
  vi.restoreAllMocks();
  process.chdir(originalCwd);
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});
async function sandbox() {
  // process.cwd() resolves macOS's temporary-directory symlink after chdir.
  const dir = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-ante-test-")));
  dirs.push(dir);
  return dir;
}

describe("Ante instructions", () => {
  it("installs idempotent guidance and removes only its own block", async () => {
    const root = await sandbox();
    const path = join(root, "AGENTS.md");
    const original = "    indented example\n\n\n# project rules\n\n<!-- tokenjuice:other begin -->\nkeep this\n<!-- tokenjuice:other end -->";
    await writeFile(path, original);
    expect((await doctorAnteInstructions(path)).status).toBe("disabled");
    const first = await installAnteInstructions(path);
    expect(await readFile(first.backupPath!, "utf8")).toBe(original);
    const installed = await readFile(path, "utf8");
    expect(installed.endsWith(original)).toBe(true);
    expect(installed).toContain("through Ante");
    expect(installed).toContain("tokenjuice wrap --raw -- <command>");
    await installAnteInstructions(path);
    expect(await readFile(path, "utf8")).toBe(installed);
    expect((await doctorAnteInstructions(path)).status).toBe("ok");
    expect((await uninstallAnteInstructions(path)).removed).toBe(true);
    expect(await readFile(path, "utf8")).toBe(original);
    expect((await uninstallAnteInstructions(path)).removed).toBe(false);
  });

  it("uses the nearest CLAUDE.md fallback without shadowing it with a new AGENTS.md", async () => {
    const root = await sandbox();
    const nested = join(root, "nested");
    await mkdir(join(root, ".git"));
    await mkdir(nested);
    await writeFile(join(root, "AGENTS.md"), "root rules\n");
    await writeFile(join(nested, "CLAUDE.md"), "nested rules\n");
    process.chdir(nested);
    const result = await installAnteInstructions();
    expect(result.instructionsPath).toBe(join(nested, "CLAUDE.md"));
    expect(await readFile(join(root, "AGENTS.md"), "utf8")).toBe("root rules\n");
    await expect(readFile(join(nested, "AGENTS.md"))).rejects.toMatchObject({ code: "ENOENT" });
    expect((await doctorAnteInstructions()).status).toBe("ok");
  });

  it("creates an explicit project file and prefers AGENTS.md to CLAUDE.md", async () => {
    const root = await sandbox();
    const options = { projectDir: root };
    expect((await installAnteInstructions(join(root, "AGENTS.md"), options)).instructionsPath).toBe(join(root, "AGENTS.md"));
    await writeFile(join(root, "CLAUDE.md"), "fallback\n");
    expect((await doctorAnteInstructions(undefined, options)).instructionsPath).toBe(join(root, "AGENTS.md"));
    expect(await readFile(join(root, "CLAUDE.md"), "utf8")).toBe("fallback\n");
  });

  it.each([
    { git: true, explicit: false },
    { git: false, explicit: false },
    { git: true, explicit: true },
    { git: false, explicit: true },
  ])("keeps automatic targets inside the project (Git: $git, explicit: $explicit)", async ({ git, explicit }) => {
    const parent = await sandbox();
    const project = join(parent, "project");
    const nested = join(project, "nested");
    await mkdir(nested, { recursive: true });
    if (git) await mkdir(join(project, ".git"));
    else vi.spyOn(projectRoot, "findGitRoot").mockResolvedValue(undefined);
    const sharedDirs = git || explicit ? [parent] : [parent, project];
    for (const dir of sharedDirs) {
      await writeFile(join(dir, "AGENTS.md"), "shared agent instructions\r\n\n");
      await writeFile(join(dir, "CLAUDE.md"), "shared fallback instructions\n");
    }
    const sharedPath = join(sharedDirs[sharedDirs.length - 1]!, "AGENTS.md");
    await installAnteInstructions(sharedPath);
    const sharedPaths = sharedDirs.flatMap((dir) => [join(dir, "AGENTS.md"), join(dir, "CLAUDE.md")]);
    const shared = await Promise.all(sharedPaths.map((path) => readFile(path, "utf8")));
    const parentEntries = await readdir(parent);
    const options = explicit ? { projectDir: project } : {};
    const path = join(git || explicit ? project : nested, "AGENTS.md");
    process.chdir(nested);
    expect(await doctorAnteInstructions(undefined, options)).toMatchObject({ instructionsPath: sharedPath, status: "warn" });
    await expect(uninstallAnteInstructions(undefined, options)).rejects.toThrow("Ante inherits instructions outside the project");
    await expect(installAnteInstructions(undefined, options)).rejects.toThrow("Ante inherits instructions outside the project");
    await expect(readFile(path)).rejects.toMatchObject({ code: "ENOENT" });
    expect(await Promise.all(sharedPaths.map((path) => readFile(path, "utf8")))).toEqual(shared);
    await writeFile(path, "project instructions\r\n\n");
    expect((await installAnteInstructions(undefined, options)).instructionsPath).toBe(path);
    const installed = await readFile(path, "utf8");
    await installAnteInstructions(undefined, options);
    expect(await readFile(path, "utf8")).toBe(installed);
    expect(await doctorAnteInstructions(undefined, options)).toMatchObject({ instructionsPath: path, status: "ok" });
    expect((await uninstallAnteInstructions(undefined, options)).removed).toBe(true);
    expect(await readFile(path, "utf8")).toBe("project instructions\r\n\n");
    expect(await Promise.all(sharedPaths.map((path) => readFile(path, "utf8")))).toEqual(shared);
    expect(await readdir(parent)).toEqual(parentEntries);
  });

  it.each(["AGENTS.md", "CLAUDE.md"])("allows an explicit shared %s target outside the project", async (name) => {
    const parent = await sandbox();
    const project = join(parent, "project");
    await mkdir(project);
    const path = join(parent, name);
    const original = "shared instructions\r\n\n";
    await writeFile(path, original);
    const options = { projectDir: project };
    expect((await installAnteInstructions(path, options)).instructionsPath).toBe(path);
    expect(await doctorAnteInstructions(path, options)).toMatchObject({ instructionsPath: path, status: "ok" });
    expect((await uninstallAnteInstructions(path, options)).removed).toBe(true);
    expect(await readFile(path, "utf8")).toBe(original);
  });

  it.each(["AGENTS.md", "CLAUDE.md"])("leaves uninstalled inherited %s untouched on uninstall", async (name) => {
    const parent = await sandbox();
    const project = join(parent, "project");
    await mkdir(join(project, ".git"), { recursive: true });
    const path = join(parent, name);
    const original = "shared rules\r\n\n";
    await writeFile(path, original);
    process.chdir(project);
    expect(await uninstallAnteInstructions()).toEqual({ instructionsPath: path, removed: false });
    expect(await readFile(path, "utf8")).toBe(original);
    await expect(readFile(join(project, "AGENTS.md"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("refuses to overwrite or uninstall unmatched markers", async () => {
    const root = await sandbox();
    const path = join(root, "AGENTS.md");
    const original = "<!-- tokenjuice:ante begin -->\nkeep these rules\n";
    await writeFile(path, original);
    expect((await doctorAnteInstructions(path)).status).toBe("broken");
    await expect(installAnteInstructions(path)).rejects.toThrow("malformed");
    await expect(uninstallAnteInstructions(path)).rejects.toThrow("malformed");
    expect(await readFile(path, "utf8")).toBe(original);
  });
});
