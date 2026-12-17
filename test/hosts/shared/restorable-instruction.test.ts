import { mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { installDockerAgentPrompt, uninstallDockerAgentPrompt } from "../../../src/hosts/docker-agent/index.js";
import { installMiniSweAgentConfig, uninstallMiniSweAgentConfig } from "../../../src/hosts/mini-swe-agent/index.js";
import { installSweAgentConfig, uninstallSweAgentConfig } from "../../../src/hosts/swe-agent/index.js";

let dir: string;
let path: string;
beforeEach(async () => {
  dir = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-restore-config-")));
  path = join(dir, "config");
  await writeFile(path, "# local settings\r\n");
  await writeFile(path + ".bak", "older");
});

afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

describe.each([
  { name: "Docker Agent", install: installDockerAgentPrompt, uninstall: uninstallDockerAgentPrompt },
  { name: "mini-SWE-agent", install: installMiniSweAgentConfig, uninstall: uninstallMiniSweAgentConfig },
  { name: "SWE-agent", install: installSweAgentConfig, uninstall: uninstallSweAgentConfig },
])("$name instruction files", ({ install, uninstall }) => {
  it("keeps a local addition through removal, reinstall and repeated removal", async () => {
    await install(path);
    const edited = await readFile(path, "utf8") + "# my settings\r\n";
    await writeFile(path, edited);
    expect((await uninstall(path)).removed).toBe(false);
    expect(await readFile(path, "utf8")).toBe(edited);
    expect((await install(path)).backupPath).toBe(path + ".bak.2");
    expect((await uninstall(path)).removed).toBe(true);
    expect((await uninstall(path)).removed).toBe(false);
    expect(await readFile(path, "utf8")).toBe(edited);
    expect(await readFile(path + ".bak.1", "utf8")).toBe("# local settings\r\n");
  });

  it("stops before deleting the installation if its backup is missing", async () => {
    await install(path);
    const installed = await readFile(path);
    await rm(path + ".bak.1");
    await expect(uninstall(path)).rejects.toThrow(/backup/u);
    expect(await readFile(path)).toEqual(installed);
    expect(await readFile(path + ".bak", "utf8")).toBe("older");
  });
});

const xml = new URL("../fixtures/v0.11.3-mini-swe-agent.yaml", import.meta.url);

it("restores the recorded backup directly from the published XML fragment", async () => {
  await writeFile(path, await readFile(xml));
  await writeFile(path + ".bak.1", "# original\r\n");
  expect((await uninstallMiniSweAgentConfig(path)).removed).toBe(true);
  expect(await readFile(path, "utf8")).toBe("# original\r\n");
  expect(await readFile(path + ".bak", "utf8")).toBe("older");
});

it("replaces the published XML with current JSON while retaining its backup reference", async () => {
  await installMiniSweAgentConfig(path);
  const expected = await readFile(path, "utf8");
  expect(expected).toContain("output.output | tojson");
  expect(expected).toContain("mini-swe-agent-restore-backup=.bak.1");
  await writeFile(path, await readFile(xml));
  await installMiniSweAgentConfig(path);
  expect(await readFile(path, "utf8")).toBe(expected);
  expect((await uninstallMiniSweAgentConfig(path)).removed).toBe(true);
  expect(await readFile(path, "utf8")).toBe("# local settings\r\n");
  expect(await readFile(path + ".bak", "utf8")).toBe("older");
});

it("keeps the original slot empty if an XML upgrade is missing its backup", async () => {
  const legacy = await readFile(xml);
  await writeFile(path, legacy);
  await expect(installMiniSweAgentConfig(path)).rejects.toThrow(/backup/u);
  expect(await readFile(path)).toEqual(legacy);
  await expect(readFile(path + ".bak.1")).rejects.toMatchObject({ code: "ENOENT" });
});

it("preserves a local edit to the XML fragment", async () => {
  const edited = await readFile(xml, "utf8") + "# my changes\n";
  await writeFile(path, edited);
  expect((await uninstallMiniSweAgentConfig(path)).removed).toBe(false);
  await installMiniSweAgentConfig(path);
  await uninstallMiniSweAgentConfig(path);
  expect(await readFile(path, "utf8")).toBe(edited);
});
