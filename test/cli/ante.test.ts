import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it, vi } from "vitest";

import { main } from "../../src/cli/main.js";
import { shellQuote } from "../../src/hosts/shared/hook-command.js";

const dirs: string[] = [];
const originalCwd = process.cwd();
afterEach(async () => {
  process.chdir(originalCwd);
  vi.restoreAllMocks();
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

it.each(["AGENTS.md", "CLAUDE.md"])("requires an explicit CLI target to manage inherited %s", async (name) => {
  const parent = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice ante cli-")));
  dirs.push(parent);
  const project = join(parent, "project");
  const nested = join(project, "nested");
  await mkdir(nested, { recursive: true });
  await mkdir(join(project, ".git"));
  const path = join(parent, name);
  const original = "shared rules\r\n\n";
  await writeFile(path, original);
  process.chdir(nested);
  const stdout = vi.spyOn(process.stdout, "write").mockReturnValue(true);
  const invoke = async (action: string) => {
    stdout.mockClear();
    const args = [action, "ante", path, "--format", "json"];
    const status = await main(args);
    const output = stdout.mock.calls.map(([chunk]) => String(chunk)).join("");
    return { status, output };
  };
  expect(await main(["install", "ante", path])).toBe(0);
  expect(stdout.mock.calls.map(([chunk]) => String(chunk)).join("")).toContain(`tokenjuice doctor ante ${shellQuote(path)}`);
  expect((await invoke("install")).status).toBe(0);
  const installed = await readFile(path, "utf8");
  expect(installed).toContain("<!-- tokenjuice:ante begin -->");
  for (const action of ["install", "uninstall"]) {
    await expect(main([action, "ante", "--format", "json"])).rejects.toThrow("Ante inherits instructions outside the project");
    expect(await readFile(path, "utf8")).toBe(installed);
    await expect(readFile(join(project, "AGENTS.md"))).rejects.toMatchObject({ code: "ENOENT" });
  }
  stdout.mockClear();
  expect(await main(["doctor", "ante", "--format", "json"])).toBe(0);
  const inheritedDoctor = JSON.parse(stdout.mock.calls.map(([chunk]) => String(chunk)).join(""));
  expect(inheritedDoctor).toMatchObject({ instructionsPath: path, status: "warn" });
  expect(inheritedDoctor.fixCommand).toContain(path);
  expect(await readFile(path, "utf8")).toBe(installed);
  const doctor = await invoke("doctor");
  expect(doctor.status).toBe(0);
  expect(JSON.parse(doctor.output)).toMatchObject({ instructionsPath: path, status: "ok" });
  const uninstall = await invoke("uninstall");
  expect(uninstall.status).toBe(0);
  expect(JSON.parse(uninstall.output)).toMatchObject({ instructionsPath: path, removed: true });
  expect(await readFile(path, "utf8")).toBe(original);
  stdout.mockClear();
  expect(await main(["uninstall", "ante", path])).toBe(0);
  expect(stdout.mock.calls.map(([chunk]) => String(chunk)).join("")).toContain(`tokenjuice install ante ${shellQuote(path)}`);
});
