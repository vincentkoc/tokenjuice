import { mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { installJetBrainsAiRule, uninstallJetBrainsAiRule } from "../../../src/hosts/jetbrains-ai/index.js";
import { installZencoderRule, uninstallZencoderRule } from "../../../src/hosts/zencoder/index.js";

let dir: string;
let path: string;
beforeEach(async () => {
  dir = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-local-rules-")));
  path = join(dir, "rule.md");
  await writeFile(path, "original\r\n");
  await writeFile(path + ".bak", "older");
});
afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

describe.each([
  { name: "jetbrains-ai", install: installJetBrainsAiRule, uninstall: uninstallJetBrainsAiRule },
  { name: "zencoder", install: installZencoderRule, uninstall: uninstallZencoderRule },
])("$name project rules", ({ name, install, uninstall }) => {
  it.each([false, true])("restores a v0.11.3 rule's recorded backup with reinstall set to %s", async (reinstall) => {
    const previous = await readFile(new URL(`../fixtures/v0.11.3-${name}.md`, import.meta.url));
    await writeFile(path, previous);
    await writeFile(path + ".tokenjuice.bak", "original\r\n");
    if (reinstall) await install(path);
    expect((await uninstall(path)).removed).toBe(true);
    expect(await readFile(path, "utf8")).toBe("original\r\n");
    expect(await readFile(path + ".bak", "utf8")).toBe("older");
  });

  it("keeps edited rules with ownership and backup markers", async () => {
    await install(path);
    const edited = await readFile(path, "utf8") + "Additional rule\r\n";
    await writeFile(path, edited);
    expect((await uninstall(path)).removed).toBe(false);
    expect(await readFile(path, "utf8")).toBe(edited);
    expect((await install(path)).backupPath).toBe(path + ".tokenjuice-1.bak");
    expect((await uninstall(path)).removed).toBe(true);
    expect((await uninstall(path)).removed).toBe(false);
    expect(await readFile(path, "utf8")).toBe(edited);
    expect(await readFile(path + ".tokenjuice.bak", "utf8")).toBe("original\r\n");
    expect(await readFile(path + ".bak", "utf8")).toBe("older");
  });

  it("does not restore a different existing backup after only the suffix changes", async () => {
    await install(path);
    const edited = (await readFile(path, "utf8")).replace("restore-backup=.tokenjuice.bak", "restore-backup=.bak");
    await writeFile(path, edited);
    await expect(uninstall(path)).rejects.toThrow(/backup does not match/u);
    await expect(install(path)).rejects.toThrow(/backup does not match/u);
    expect(await readFile(path, "utf8")).toBe(edited);
    expect(await readFile(path + ".bak", "utf8")).toBe("older");
    expect(await readFile(path + ".tokenjuice.bak", "utf8")).toBe("original\r\n");
  });

  it("keeps all files when the recorded backup changes in place", async () => {
    await install(path);
    const installed = await readFile(path);
    await writeFile(path + ".tokenjuice.bak", "changed");
    await expect(install(path)).rejects.toThrow(/backup does not match/u);
    await expect(uninstall(path)).rejects.toThrow(/backup does not match/u);
    expect(await readFile(path)).toEqual(installed);
    expect(await readFile(path + ".bak", "utf8")).toBe("older");
    expect(await readFile(path + ".tokenjuice.bak", "utf8")).toBe("changed");
  });

  it("leaves the rule in place if its recorded backup is gone", async () => {
    await install(path);
    const installed = await readFile(path);
    await rm(path + ".tokenjuice.bak");
    await expect(uninstall(path)).rejects.toThrow(/backup/u);
    expect(await readFile(path)).toEqual(installed);
    expect(await readFile(path + ".bak", "utf8")).toBe("older");
  });
});

it("leaves the missing original slot empty when upgrading a legacy JetBrains rule", async () => {
  await rm(path + ".bak");
  await installJetBrainsAiRule(path);
  const legacy = (await readFile(path, "utf8")).replace("restore-backup=.bak", "restore-backup");
  await writeFile(path, legacy);
  await rm(path + ".bak");

  await expect(installJetBrainsAiRule(path)).rejects.toThrow(/backup/u);
  expect(await readFile(path, "utf8")).toBe(legacy);
  await expect(readFile(path + ".bak")).rejects.toMatchObject({ code: "ENOENT" });
});

it("retains additions to a JetBrains rule with the old unnumbered marker", async () => {
  await rm(path + ".bak");
  await installJetBrainsAiRule(path);
  const edited = (await readFile(path, "utf8")).replace("restore-backup=.bak", "restore-backup") + "# Added locally\n";
  await writeFile(path, edited);
  expect((await uninstallJetBrainsAiRule(path)).removed).toBe(false);
  await installJetBrainsAiRule(path);
  await uninstallJetBrainsAiRule(path);
  expect(await readFile(path, "utf8")).toBe(edited);
  expect(await readFile(path + ".bak", "utf8")).toBe("original\r\n");
});
