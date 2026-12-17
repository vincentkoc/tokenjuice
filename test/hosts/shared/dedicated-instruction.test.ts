import { mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { doctorAiderConvention, installAiderConvention, uninstallAiderConvention } from "../../../src/hosts/aider/index.js";
import { doctorContinueRule, installContinueRule, uninstallContinueRule } from "../../../src/hosts/continue/index.js";
import { doctorWindsurfRule, installWindsurfRule, uninstallWindsurfRule } from "../../../src/hosts/windsurf/index.js";

const hosts = [
  { name: "Aider", install: installAiderConvention, uninstall: uninstallAiderConvention, doctor: doctorAiderConvention },
  { name: "Continue", install: installContinueRule, uninstall: uninstallContinueRule, doctor: doctorContinueRule },
  { name: "Windsurf", install: installWindsurfRule, uninstall: uninstallWindsurfRule, doctor: doctorWindsurfRule },
];

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function fixture() {
  const dir = await mkdtemp(join(tmpdir(), "tokenjuice-dedicated-"));
  dirs.push(dir);
  return { dir, path: join(dir, "custom.md") };
}

describe.each(hosts)("$name dedicated instructions", ({ install, uninstall, doctor }) => {
  it("restores the original, even when an older backup has a higher number", async () => {
    const { path, dir } = await fixture();
    const original = "local instructions\r\n";
    await writeFile(path, original);
    await writeFile(path + ".bak.1", "older backup");
    expect((await uninstall(path)).removed).toBe(false);
    expect((await install(path)).backupPath).toBe(path + ".bak");
    expect((await install(path)).backupPath).toBeUndefined();
    expect((await doctor(path)).status).toBe("ok");
    expect((await uninstall(path)).removed).toBe(true);
    expect((await uninstall(path)).removed).toBe(false);
    expect((await doctor(path)).status).toBe("disabled");
    expect(await readFile(path, "utf8")).toBe(original);
    expect(await readFile(path + ".bak.1", "utf8")).toBe("older backup");
    expect((await readdir(dir)).sort()).toEqual(["custom.md", "custom.md.bak", "custom.md.bak.1"]);
  });

  it("keeps edits even when the original backup marker is still present", async () => {
    const { path } = await fixture();
    await writeFile(path, "original");
    await install(path);
    const edited = "local edit\n" + await readFile(path, "utf8");
    await writeFile(path, edited);
    expect((await uninstall(path)).removed).toBe(false);
    expect(await readFile(path, "utf8")).toBe(edited);
    expect(await readFile(path + ".bak", "utf8")).toBe("original");
  });
});

it.each(["missing", "changed", "linked"])("keeps the installation when its backup is %s", async (state) => {
  const { path } = await fixture();
  await writeFile(path + ".bak", "older");
  await writeFile(path, "");
  await installAiderConvention(path);
  const installed = await readFile(path);
  const backup = path + ".bak.1";
  await rm(backup);
  if (state === "changed") await writeFile(backup, "different");
  if (state === "linked") {
    await writeFile(path + ".other", "");
    await symlink(path + ".other", backup);
  }
  await expect(uninstallAiderConvention(path)).rejects.toThrow(/backup|symlink/u);
  await expect(installAiderConvention(path)).rejects.toThrow(/backup|symlink/u);
  expect(await readFile(path)).toEqual(installed);
  expect(await readFile(path + ".bak", "utf8")).toBe("older");
});

it("round trips original bytes without decoding them as Markdown", async () => {
  const { path } = await fixture();
  const bytes = Buffer.from([255, 0, 13, 10]);
  await writeFile(path, bytes);
  await installAiderConvention(path);
  await uninstallAiderConvention(path);
  expect(await readFile(path)).toEqual(bytes);
});
