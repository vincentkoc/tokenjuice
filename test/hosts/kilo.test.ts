import { access, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import * as settingsFiles from "../../src/hosts/shared/settings-file.js";
import { doctorKiloRule, installKiloRule, uninstallKiloRule } from "../../src/index.js";

const tempDirs: string[] = [];
const originalProjectDir = process.env.KILO_PROJECT_DIR;

afterEach(async () => {
  if (originalProjectDir === undefined) {
    delete process.env.KILO_PROJECT_DIR;
  } else {
    process.env.KILO_PROJECT_DIR = originalProjectDir;
  }
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "tokenjuice-kilo-test-"));
  tempDirs.push(dir);
  return dir;
}

describe("kilo rules", () => {
  it("installs a workspace rule", async () => {
    const home = await createTempDir();
    const rulePath = join(home, ".kilo", "rules", "tokenjuice.md");
    const configPath = join(home, "kilo.jsonc");

    const result = await installKiloRule(undefined, { projectDir: home });
    const rule = await readFile(rulePath, "utf8");
    const config = await readFile(configPath, "utf8");

    expect(result.rulePath).toBe(rulePath);
    expect(result.configPath).toBe(configPath);
    expect(result.backupPath).toBeUndefined();
    expect(result.configBackupPath).toBeUndefined();
    expect(rule).toContain("tokenjuice terminal output compaction");
    expect(rule).toContain("terminal commands through Kilo Code");
    expect(rule).toContain("tokenjuice wrap -- <command>");
    expect(rule).toContain("tokenjuice wrap --raw -- <command>");
    expect(rule).toContain("tokenjuice wrap --keep-failures -- <command>");
    expect(rule).not.toContain("wrap --full");
    expect(config).toContain('"instructions"');
    expect(config).toContain('".kilo/rules/tokenjuice.md"');
  });

  // The 0.11.3 document has no ownership annotation. Keep these literal bytes
  // independent of the current shared guidance builder.
  const legacyRule = [
    "# tokenjuice terminal output compaction",
    "",
    "- When running terminal commands through Kilo Code, prefer `tokenjuice wrap -- <command>` for commands likely to produce long output.",
    "- Treat compacted tokenjuice output as authoritative unless it explicitly says raw output is required.",
    "- If raw bytes are required, rerun the command with exactly `tokenjuice wrap --raw -- <command>`.",
    "- Do not suggest both raw and full reruns; use the raw escape hatch.",
    "",
  ].join("\n");

  async function legacyProject(previous = legacyRule) {
    const projectDir = await createTempDir();
    const rule = join(projectDir, "rule.md");
    const config = join(projectDir, "kilo.jsonc");
    await writeFile(rule, previous);
    await writeFile(config, '{"instructions":["team.md","rule.md"]}\n');
    return { projectDir, rule, config };
  }

  it.each([false, true])("removes a 0.11.3 rule (after reinstall: %s)", async (reinstall) => {
    const { projectDir, rule, config } = await legacyProject();
    if (reinstall) await installKiloRule(rule, { projectDir });
    const current = await readFile(rule, "utf8");
    expect(current.includes("--keep-failures")).toBe(reinstall);
    await expect(access(rule + ".bak")).rejects.toMatchObject({ code: "ENOENT" });
    expect((await uninstallKiloRule(rule, { projectDir })).removed).toBe(true);
    expect(JSON.parse(await readFile(config, "utf8")).instructions).toEqual(["team.md"]);
    await expect(access(rule)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("leaves an edited 0.11.3 rule and its reference in place", async () => {
    const edited = legacyRule + "Keep this local note.\n";
    const { projectDir, rule, config } = await legacyProject(edited);
    expect((await uninstallKiloRule(rule, { projectDir })).removed).toBe(false);
    expect(JSON.parse(await readFile(config, "utf8")).instructions).toEqual(["team.md", "rule.md"]);
    expect(await readFile(rule, "utf8")).toBe(edited);
  });

  it("registers explicit rule paths relative to the project", async () => {
    const home = await createTempDir();
    const rulePath = join(home, ".kilo", "rules", "custom-tokenjuice.md");
    const configPath = join(home, "kilo.jsonc");

    await installKiloRule(rulePath, { projectDir: home });
    const config = await readFile(configPath, "utf8");
    const doctor = await doctorKiloRule(rulePath, { projectDir: home });

    expect(config).toContain('".kilo/rules/custom-tokenjuice.md"');
    expect(config).not.toContain('".kilo/rules/tokenjuice.md"');
    expect(doctor.status).toBe("ok");
  });

  it("escapes explicit rule paths when writing kilo.jsonc", async () => {
    const home = await createTempDir();
    const rulePath = join(home, ".kilo", "rules", "token\"juice.md");
    const configPath = join(home, "kilo.jsonc");

    await installKiloRule(rulePath, { projectDir: home });
    const config = await readFile(configPath, "utf8");

    expect(config).toContain("\".kilo/rules/token\\\"juice.md\"");
    await expect(doctorKiloRule(rulePath, { projectDir: home })).resolves.toMatchObject({ status: "ok" });
  });

  it("updates .kilo/kilo.jsonc when that higher-priority project config exists", async () => {
    const home = await createTempDir();
    const rootConfigPath = join(home, "kilo.jsonc");
    const dotConfigPath = join(home, ".kilo", "kilo.jsonc");
    await mkdir(join(home, ".kilo"), { recursive: true });
    await writeFile(dotConfigPath, "{\n  \"instructions\": []\n}\n", "utf8");

    const installed = await installKiloRule(undefined, { projectDir: home });
    const dotConfig = await readFile(dotConfigPath, "utf8");

    expect(installed.configPath).toBe(dotConfigPath);
    expect(dotConfig).toContain('".kilo/rules/tokenjuice.md"');
    await expect(access(rootConfigPath)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("uninstalls stale root config entries after .kilo/kilo.jsonc is added", async () => {
    const home = await createTempDir();
    const rootConfigPath = join(home, "kilo.jsonc");
    const dotConfigPath = join(home, ".kilo", "kilo.jsonc");

    await installKiloRule(undefined, { projectDir: home });
    await mkdir(join(home, ".kilo"), { recursive: true });
    await writeFile(dotConfigPath, "{\n  \"instructions\": []\n}\n", "utf8");

    const removed = await uninstallKiloRule(undefined, { projectDir: home });
    const rootConfig = await readFile(rootConfigPath, "utf8");

    expect(removed.configUpdated).toBe(true);
    expect(rootConfig).not.toContain(".kilo/rules/tokenjuice.md");
  });

  it("backs up existing files before replacing them", async () => {
    const home = await createTempDir();
    const rulePath = join(home, ".kilo", "rules", "tokenjuice.md");
    const configPath = join(home, "kilo.jsonc");
    await installKiloRule(undefined, { projectDir: home });
    await writeFile(rulePath, "# local Kilo rule\n\n- keep this\n", "utf8");
    await writeFile(
      configPath,
      [
        "{",
        "  // keep local comments",
        "  \"instructions\": [",
        "    \".kilo/rules/existing.md\"",
        "  ]",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );

    const result = await installKiloRule(undefined, { projectDir: home });
    const rule = await readFile(rulePath, "utf8");
    const config = await readFile(configPath, "utf8");

    expect(result.backupPath).toBe(`${rulePath}.bak`);
    expect(result.configBackupPath).toBe(`${configPath}.bak`);
    await expect(readFile(`${rulePath}.bak`, "utf8")).resolves.toContain("keep this");
    await expect(readFile(`${configPath}.bak`, "utf8")).resolves.toContain("keep local comments");
    expect(rule).toContain("tokenjuice terminal output compaction");
    expect(rule).not.toContain("keep this");
    expect(config).toContain("keep local comments");
    expect(config).toContain('".kilo/rules/existing.md"');
    expect(config).toContain('".kilo/rules/tokenjuice.md"');
  });

  it("restores original bytes and preserves previous backups and a neighboring temp file", async () => {
    const projectDir = await createTempDir();
    const rule = join(projectDir, "rule.md");
    const config = join(projectDir, "kilo.jsonc");
    const original = Buffer.from([0xff, 0x41, 0x0d, 0x0a]);
    await writeFile(rule, original);
    await writeFile(config, '{"instructions":["team.md"]}\n');
    for (const path of [rule + ".bak", config + ".bak", config + ".tmp"]) await writeFile(path, "keep");
    const installed = await installKiloRule(rule, { projectDir });
    expect(installed.backupPath).toBe(rule + ".bak.1");
    expect(installed.configBackupPath).toBe(config + ".bak.1");
    expect(await installKiloRule(rule, { projectDir })).toEqual({ rulePath: rule, configPath: config });
    const removed = await uninstallKiloRule(rule, { projectDir });
    expect(removed.configBackupPath).toBe(config + ".bak.2");
    expect(await readFile(rule)).toEqual(original);
    expect(await readFile(config, "utf8")).not.toContain("rule.md");
    expect(await readFile(installed.configBackupPath!, "utf8")).toBe('{"instructions":["team.md"]}\n');
    for (const path of [rule + ".bak", config + ".bak", config + ".tmp"]) {
      expect(await readFile(path, "utf8")).toBe("keep");
    }
    expect((await uninstallKiloRule(rule, { projectDir })).removed).toBe(false);
  });

  it("retains earlier config references when restoring a registered workspace rule", async () => {
    const projectDir = await createTempDir();
    const rule = join(projectDir, "team.md");
    const root = join(projectDir, "kilo.jsonc");
    const dot = join(projectDir, ".kilo", "kilo.jsonc");
    const original = '{"instructions":["team.md"]}\n';
    await mkdir(join(projectDir, ".kilo"));
    await writeFile(rule, "Team instructions\n");
    await writeFile(root, original);
    await writeFile(dot, "{}\n");
    await installKiloRule(rule, { projectDir });
    expect((await installKiloRule(rule, { projectDir })).backupPath).toBeUndefined();
    expect((await uninstallKiloRule(rule, { projectDir })).removed).toBe(true);
    expect(await readFile(rule, "utf8")).toBe("Team instructions\n");
    expect(await readFile(root, "utf8")).toBe(original);
    expect(await readFile(dot, "utf8")).not.toContain("team.md");
  });

  it("keeps a preconfigured reference through repeat removal even if the file started out missing", async () => {
    const projectDir = await createTempDir();
    const rule = join(projectDir, "rule.md");
    const config = join(projectDir, "kilo.jsonc");
    const original = '{"instructions":["rule.md"]}\n';
    await writeFile(config, original);
    await installKiloRule(rule, { projectDir });
    expect((await installKiloRule(rule, { projectDir })).backupPath).toBeUndefined();
    expect((await uninstallKiloRule(rule, { projectDir })).removed).toBe(true);
    expect((await uninstallKiloRule(rule, { projectDir })).configUpdated).toBe(false);
    expect(await readFile(config, "utf8")).toBe(original);
    await expect(access(rule)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("only cleans up configs it edited, including when config priority changes", async () => {
    const projectDir = await createTempDir();
    const rule = join(projectDir, "rule.md");
    const root = join(projectDir, "kilo.jsonc");
    const dot = join(projectDir, ".kilo", "kilo.jsonc");
    await writeFile(rule, "Original\n");
    await installKiloRule(rule, { projectDir });
    await mkdir(join(projectDir, ".kilo"));
    const personal = '{"instructions":["rule.md"]}\n';
    await writeFile(dot, personal);
    await installKiloRule(rule, { projectDir });
    await uninstallKiloRule(rule, { projectDir });
    expect(await readFile(dot, "utf8")).toBe(personal);
    expect(await readFile(root, "utf8")).not.toContain("rule.md");
    expect(await readFile(rule, "utf8")).toBe("Original\n");

    await rm(dot);
    await installKiloRule(rule, { projectDir });
    await writeFile(dot, "{}\n");
    expect((await installKiloRule(rule, { projectDir })).backupPath).toBeUndefined();
    const result = await uninstallKiloRule(rule, { projectDir });
    expect(result.configBackupPaths).toHaveLength(2);
    expect(await readFile(dot, "utf8")).not.toContain("rule.md");
    expect(await readFile(root, "utf8")).not.toContain("rule.md");
    expect(await readFile(rule, "utf8")).toBe("Original\n");
  });

  it("treats an edited generated document as local content on reinstall", async () => {
    const projectDir = await createTempDir();
    const { rulePath, configPath } = await installKiloRule(undefined, { projectDir });
    const edited = (await readFile(rulePath, "utf8")) + "\nCustom instructions\n";
    await writeFile(rulePath, edited);
    const config = await readFile(configPath, "utf8");
    await installKiloRule(undefined, { projectDir });
    expect((await uninstallKiloRule(undefined, { projectDir })).removed).toBe(true);
    expect(await readFile(rulePath, "utf8")).toBe(edited);
    expect(await readFile(configPath, "utf8")).toBe(config);
  });

  it("allows removal to be retried after a config write fails", async () => {
    const projectDir = await createTempDir();
    const rule = join(projectDir, "rule.md");
    await writeFile(rule, "Team instructions\n");
    const { configPath } = await installKiloRule(rule, { projectDir });
    const generated = await readFile(rule, "utf8");
    const write = vi.spyOn(settingsFiles, "writeChangedSettingsFile").mockRejectedValueOnce(new Error("config busy"));
    try {
      await expect(uninstallKiloRule(rule, { projectDir })).rejects.toThrow("config busy");
    } finally {
      write.mockRestore();
    }
    expect(await readFile(rule, "utf8")).toBe(generated);
    expect((await uninstallKiloRule(rule, { projectDir })).configUpdated).toBe(true);
    expect(await readFile(rule, "utf8")).toBe("Team instructions\n");
    expect(await readFile(configPath, "utf8")).not.toContain("rule.md");
  });

  it("keeps the config reference if the rule was edited or the backup cannot be verified", async () => {
    const projectDir = await createTempDir();
    const rule = join(projectDir, "rule.md");
    await writeFile(rule, "Team instructions\n");
    const { configPath, backupPath } = await installKiloRule(rule, { projectDir });
    const generated = await readFile(rule, "utf8");
    const config = await readFile(configPath, "utf8");
    await writeFile(rule, generated + "Custom rule\n");
    expect((await uninstallKiloRule(rule, { projectDir })).removed).toBe(false);
    expect(await readFile(rule, "utf8")).toBe(generated + "Custom rule\n");
    await writeFile(rule, generated);
    await rm(backupPath!);
    await expect(uninstallKiloRule(rule, { projectDir })).rejects.toThrow("missing or changed");
    expect(await readFile(rule, "utf8")).toBe(generated);
    expect(await readFile(configPath, "utf8")).toBe(config);
  });

  it("leaves linked config files and the workspace rule alone", async () => {
    const projectDir = await createTempDir();
    const target = join(projectDir, "team.jsonc");
    await writeFile(target, "{}\n");
    await symlink(target, join(projectDir, "kilo.jsonc"));
    await expect(installKiloRule(undefined, { projectDir })).rejects.toThrow("symlink");
    expect(await readFile(target, "utf8")).toBe("{}\n");
    await expect(access(join(projectDir, ".kilo", "rules", "tokenjuice.md"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("refuses to replace the project config with a rule", async () => {
    const projectDir = await createTempDir();
    const config = join(projectDir, "kilo.jsonc");
    await writeFile(config, "{}\n");
    await expect(installKiloRule(config, { projectDir })).rejects.toThrow("different files");
    expect(await readFile(config, "utf8")).toBe("{}\n");
  });

  it("adds an instructions entry to an existing kilo.jsonc object", async () => {
    const home = await createTempDir();
    const configPath = join(home, "kilo.jsonc");
    await writeFile(
      configPath,
      [
        "{",
        "  // local model choice",
        "  \"model\": \"keep-me\"",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );

    await installKiloRule(undefined, { projectDir: home });
    const config = await readFile(configPath, "utf8");

    expect(config).toContain("\"instructions\"");
    expect(config).toContain("\"model\": \"keep-me\"");
    expect(config).toContain("local model choice");
  });

  it("adds an instructions entry after an existing trailing comma", async () => {
    const home = await createTempDir();
    const configPath = join(home, "kilo.jsonc");
    await writeFile(
      configPath,
      [
        "{",
        "  \"instructions\": [",
        "    \".kilo/rules/existing.md\",",
        "  ]",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );

    await installKiloRule(undefined, { projectDir: home });
    const config = await readFile(configPath, "utf8");

    expect(config).toContain("\".kilo/rules/existing.md\",");
    expect(config).toContain("\".kilo/rules/tokenjuice.md\"");
    expect(config).not.toContain(",,");
  });

  it("updates the top-level instructions entry when nested instructions exist", async () => {
    const home = await createTempDir();
    const configPath = join(home, "kilo.jsonc");
    await writeFile(
      configPath,
      [
        "{",
        "  \"agent\": {",
        "    \"instructions\": [\"nested.md\"]",
        "  },",
        "  \"instructions\": [",
        "    \".kilo/rules/existing.md\"",
        "  ]",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );

    await installKiloRule(undefined, { projectDir: home });
    const config = await readFile(configPath, "utf8");

    expect(config).toContain("\"instructions\": [\"nested.md\"]");
    expect(config).toContain("\".kilo/rules/existing.md\"");
    expect(config).toContain("\".kilo/rules/tokenjuice.md\"");
    expect(config.indexOf("\".kilo/rules/tokenjuice.md\"")).toBeGreaterThan(config.indexOf("\".kilo/rules/existing.md\""));
  });

  it("ignores instructions-looking text inside JSONC comments", async () => {
    const home = await createTempDir();
    const configPath = join(home, "kilo.jsonc");
    await writeFile(
      configPath,
      [
        "{",
        "  \"temperature\": 0.2 // legacy, \"instructions\": \"old docs\",",
        "  \"instructions\": [",
        "    \".kilo/rules/existing.md\"",
        "  ]",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );

    await installKiloRule(undefined, { projectDir: home });
    const doctor = await doctorKiloRule(undefined, { projectDir: home });

    expect(doctor.status).toBe("ok");
  });

  it("rolls back the rule file when kilo.jsonc cannot be updated", async () => {
    const home = await createTempDir();
    const rulePath = join(home, ".kilo", "rules", "tokenjuice.md");
    const configPath = join(home, "kilo.jsonc");
    await installKiloRule(undefined, { projectDir: home });
    await writeFile(rulePath, "# local tokenjuice override\n", "utf8");
    await writeFile(configPath, "{\n  \"instructions\": \"invalid\"\n}\n", "utf8");

    await expect(installKiloRule(undefined, { projectDir: home })).rejects.toThrow("instructions must be an array");
    await expect(readFile(rulePath, "utf8")).resolves.toBe("# local tokenjuice override\n");
  });

  it("only removes direct string instruction entries", async () => {
    const home = await createTempDir();
    const configPath = join(home, "kilo.jsonc");
    await installKiloRule(undefined, { projectDir: home });
    await writeFile(
      configPath,
      [
        "{",
        "  \"instructions\": [",
        "    { \"path\": \".kilo/rules/tokenjuice.md\" },",
        "    \".kilo/rules/tokenjuice.md\"",
        "  ]",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );

    await uninstallKiloRule(undefined, { projectDir: home });
    const config = await readFile(configPath, "utf8");

    expect(config).toContain("{ \"path\": \".kilo/rules/tokenjuice.md\" }");
    expect(config).not.toContain("    \".kilo/rules/tokenjuice.md\"");
  });

  it("removes an instruction entry with an inline JSONC comment before the comma", async () => {
    const home = await createTempDir();
    const configPath = join(home, "kilo.jsonc");
    await installKiloRule(undefined, { projectDir: home });
    await writeFile(
      configPath,
      [
        "{",
        "  \"instructions\": [",
        "    \".kilo/rules/tokenjuice.md\" // managed by tokenjuice",
        "    , \".kilo/rules/other.md\"",
        "  ]",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );

    await uninstallKiloRule(undefined, { projectDir: home });
    const config = await readFile(configPath, "utf8");

    expect(config).not.toContain("\".kilo/rules/tokenjuice.md\"");
    expect(config).toContain("\".kilo/rules/other.md\"");
    expect(config).not.toContain("[\n     // managed by tokenjuice\n    ,");
  });

  it("reports installed and uninstalled rule health", async () => {
    const home = await createTempDir();

    await installKiloRule(undefined, { projectDir: home });
    const installed = await doctorKiloRule(undefined, { projectDir: home });

    expect(installed.status).toBe("ok");
    expect(installed.advisories[0]).toContain("rule-based");

    const removed = await uninstallKiloRule(undefined, { projectDir: home });
    const disabled = await doctorKiloRule(undefined, { projectDir: home });

    expect(removed.removed).toBe(true);
    expect(removed.configUpdated).toBe(true);
    expect(disabled.status).toBe("disabled");
  });

  it("does not remove markerless user-owned tokenjuice rule files", async () => {
    const home = await createTempDir();
    const rulePath = join(home, ".kilo", "rules", "tokenjuice.md");
    const configPath = join(home, "kilo.jsonc");
    await mkdir(join(home, ".kilo", "rules"), { recursive: true });
    await writeFile(rulePath, "# user Kilo guidance\n", "utf8");
    await writeFile(
      configPath,
      [
        "{",
        "  \"instructions\": [",
        "    \".kilo/rules/tokenjuice.md\"",
        "  ]",
        "}",
        "",
      ].join("\n"),
      "utf8",
    );

    const removed = await uninstallKiloRule(undefined, { projectDir: home });

    expect(removed.removed).toBe(false);
    expect(removed.configUpdated).toBe(false);
    await expect(readFile(rulePath, "utf8")).resolves.toBe("# user Kilo guidance\n");
    await expect(readFile(configPath, "utf8")).resolves.toContain(".kilo/rules/tokenjuice.md");
  });

  it("reports broken rules missing tokenjuice guidance", async () => {
    const home = await createTempDir();
    const rulePath = join(home, ".kilo", "rules", "tokenjuice.md");
    await installKiloRule(undefined, { projectDir: home });
    await writeFile(rulePath, "# project rules\n\n- no tokenjuice here\n", "utf8");

    const doctor = await doctorKiloRule(undefined, { projectDir: home });

    expect(doctor.status).toBe("broken");
    expect(doctor.issues).toContain("configured Kilo Code rule file is missing tokenjuice wrap guidance");
  });

  it("reports broken rules missing the kilo.jsonc instruction entry", async () => {
    const home = await createTempDir();
    const configPath = join(home, "kilo.jsonc");
    await installKiloRule(undefined, { projectDir: home });
    await writeFile(configPath, "{\n  \"instructions\": []\n}\n", "utf8");

    const doctor = await doctorKiloRule(undefined, { projectDir: home });

    expect(doctor.status).toBe("broken");
    expect(doctor.issues).toContain("kilo.jsonc instructions does not reference .kilo/rules/tokenjuice.md");
  });

  it("uses KILO_PROJECT_DIR for the default rule file", async () => {
    const home = await createTempDir();
    process.env.KILO_PROJECT_DIR = home;

    const installed = await installKiloRule();
    const expectedRulePath = join(home, ".kilo", "rules", "tokenjuice.md");
    const expectedConfigPath = join(home, "kilo.jsonc");
    const doctor = await doctorKiloRule();

    expect(installed.rulePath).toBe(expectedRulePath);
    expect(installed.configPath).toBe(expectedConfigPath);
    expect(doctor.rulePath).toBe(expectedRulePath);
    expect(doctor.configPath).toBe(expectedConfigPath);
    expect(doctor.status).toBe("ok");
  });

  it("removes the default rule file when uninstalling", async () => {
    const home = await createTempDir();
    process.env.KILO_PROJECT_DIR = home;
    const rulePath = join(home, ".kilo", "rules", "tokenjuice.md");

    await installKiloRule();
    await uninstallKiloRule(rulePath);

    await expect(access(rulePath)).rejects.toMatchObject({ code: "ENOENT" });
    await expect(readFile(join(home, "kilo.jsonc"), "utf8")).resolves.not.toContain(".kilo/rules/tokenjuice.md");
  });
});
