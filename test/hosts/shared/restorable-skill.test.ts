import { mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { installCoderAgentsSkill, uninstallCoderAgentsSkill } from "../../../src/hosts/coder-agents/index.js";
import { installEcaSkill, uninstallEcaSkill } from "../../../src/hosts/eca/index.js";
import { installElyraSkill, uninstallElyraSkill } from "../../../src/hosts/elyra/index.js";
import { installNanobotSkill, uninstallNanobotSkill } from "../../../src/hosts/nanobot/index.js";
import { installPiGoSkill, uninstallPiGoSkill } from "../../../src/hosts/pi-go/index.js";

const hosts = [
  { name: "coder-agents", install: installCoderAgentsSkill, uninstall: uninstallCoderAgentsSkill },
  { name: "eca", install: installEcaSkill, uninstall: uninstallEcaSkill },
  { name: "elyra", install: installElyraSkill, uninstall: uninstallElyraSkill },
  { name: "nanobot", install: installNanobotSkill, uninstall: uninstallNanobotSkill },
  { name: "pi-go", install: installPiGoSkill, uninstall: uninstallPiGoSkill },
];

const directories: string[] = [];
afterEach(async () => {
  await Promise.all(directories.splice(0).map(dir => rm(dir, { recursive: true, force: true })));
});

describe.each(hosts)("$name workspace skills", ({ name, install, uninstall }) => {
  async function fixture() {
    const dir = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-workspace-skill-")));
    directories.push(dir);
    const options = { projectDir: dir, workspaceDir: dir };
    const { skillPath } = await install(undefined, options);
    return { skillPath, options };
  }

  it.each([false, true])("preserves edits across removal and reinstall with a prior file: %s", async (prior) => {
    const { skillPath, options } = await fixture();
    if (prior) {
      await writeFile(skillPath, "original\r\n");
      await install(skillPath, options);
    } else {
      await writeFile(skillPath + ".bak", "older\r\n");
    }
    const edited = await readFile(skillPath, "utf8") + "Local addition\r\n";
    await writeFile(skillPath, edited);
    expect((await uninstall(skillPath, options)).removed).toBe(false);
    expect(await readFile(skillPath, "utf8")).toBe(edited);

    expect((await install(skillPath, options)).backupPath).toBe(skillPath + ".bak.1");
    expect((await uninstall(skillPath, options)).removed).toBe(true);
    expect((await uninstall(skillPath, options)).removed).toBe(false);
    expect(await readFile(skillPath, "utf8")).toBe(edited);
    expect(await readFile(skillPath + ".bak", "utf8")).toBe(prior ? "original\r\n" : "older\r\n");
  });

  // Captured from the published CLI with a custom skill and an existing .bak.
  // Keep these fixtures fixed when the guidance changes.
  it.each([false, true])("restores the v0.11.3 backup with reinstall set to %s", async (reinstall) => {
    const { skillPath, options } = await fixture();
    const previous = await readFile(new URL(`../fixtures/v0.11.3-${name}.md`, import.meta.url));
    await writeFile(skillPath, previous);
    await writeFile(skillPath + ".bak", "older");
    await writeFile(skillPath + ".bak.1", "original\r\n");
    if (reinstall) await install(skillPath, options);
    expect((await uninstall(skillPath, options)).removed).toBe(true);
    expect(await readFile(skillPath, "utf8")).toBe("original\r\n");
    expect(await readFile(skillPath + ".bak", "utf8")).toBe("older");
  });

  it("keeps the skill when its numbered backup is gone", async () => {
    const { skillPath, options } = await fixture();
    await writeFile(skillPath + ".bak", "older");
    await writeFile(skillPath, "original");
    await install(skillPath, options);
    const installed = await readFile(skillPath);
    await rm(skillPath + ".bak.1");
    await expect(uninstall(skillPath, options)).rejects.toThrow(/backup/u);
    expect(await readFile(skillPath)).toEqual(installed);
    expect(await readFile(skillPath + ".bak", "utf8")).toBe("older");
  });
});
