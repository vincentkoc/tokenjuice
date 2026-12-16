import { access, chmod, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  doctorAgentLayerInstructions,
  installAgentLayerInstructions,
  uninstallAgentLayerInstructions,
} from "../../src/hosts/agent-layer/index.js";

const declaration = '[[instructions.local]]\nselectors = ["tokenjuice.md"]\norder = 40\n';

function withImport(selector: string): string {
  return declaration + [
    "[[instructions.imports]]",
    'repository = "https://example.com/rules.git"',
    `selectors = [${JSON.stringify(selector)}]`,
    "order = 5",
    "",
  ].join("\n");
}

describe("Agent Layer local instruction order", () => {
  let projectDir: string;
  let config: string;
  let path: string;

  beforeEach(async () => {
    projectDir = await mkdtemp(join(tmpdir(), "tokenjuice-layer-order-"));
    const root = join(projectDir, ".agent-layer");
    await mkdir(root);
    await writeFile(join(root, "al.version"), "1.9.5\n");
    config = join(root, "config.toml");
    path = join(root, "instructions", "tokenjuice.md");
  });

  afterEach(async () => {
    await rm(projectDir, { recursive: true, force: true });
  });

  it.each([
    ["template comments", declaration.replace(/^/gmu, "# ")],
    ["an unrelated table", declaration.replace("instructions.local", "instructions.imports")],
    ["a multiline string", 'message = """\n' + declaration + '"""\n'],
    ["a missing order", declaration.replace("order = 40", "")],
    ["a duplicate order", withImport("rules/other.md").replace("order = 5", "order = 40")],
    ["a hexadecimal order collision", withImport("rules/other.md").replace("order = 5", "order = 0x28")],
    ["a fractional order", declaration.replace("40", "40.0")],
    ["a negative order", declaration.replace("40", "-1")],
    ["two selectors", declaration + declaration.replace("40", "41")],
  ])("leaves the project untouched for %s", async (_, text) => {
    await writeFile(config, text);
    await expect(installAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("unique nonnegative order");
    await expect(access(path)).rejects.toMatchObject({ code: "ENOENT" });
    expect(await readFile(config, "utf8")).toBe(text);
  });

  it.each([
    ["an imported filename", withImport("rules/tokenjuice.md")],
    ["a normalized imported filename", withImport("rules/ＴＯＫＥＮＪＵＩＣＥ.md")],
    ["a differently cased local filename", declaration.replace("tokenjuice.md", "TokenJuice.md")],
  ])("preserves the instruction when %s conflicts", async (_, text) => {
    await writeFile(config, withImport("rules/other.md"));
    await installAgentLayerInstructions(undefined, { projectDir });
    const before = await readFile(path, "utf8");

    await writeFile(config, text);
    await expect(installAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("filename only once");
    expect((await doctorAgentLayerInstructions(undefined, { projectDir })).status).toBe("broken");
    await expect(uninstallAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("before uninstalling");
    expect(await readFile(path, "utf8")).toBe(before);
    expect(await readFile(config, "utf8")).toBe(text);
  });

  it.each([
    [".AGENT-LAYER", true],
    [".agent-layer", false],
  ] as const)("checks directory aliases under %s (already exists %s)", async (rootName, exists) => {
    const other = join(projectDir, "other");
    const root = join(other, rootName);
    const dir = join(root, "INSTRUCTIONS");
    const target = join(dir, "tokenjuice.md");
    const source = join(root, "config.toml");
    await mkdir(exists ? dir : root, { recursive: true });
    await writeFile(join(root, "al.version"), "1.9.5\n");
    await writeFile(source, "");
    const alias = join(other, rootName === ".agent-layer" ? ".AGENT-LAYER" : ".agent-layer");
    const same = await access(alias).then(() => true, () => false);

    const outcome = await installAgentLayerInstructions(target).then(
      () => "installed",
      (error: Error) => error.message,
    );
    expect(outcome).toMatch(same ? /unique nonnegative order/u : /^installed$/u);
    await writeFile(source, declaration);
    await installAgentLayerInstructions(target);
    const result = await uninstallAgentLayerInstructions(target).then(
      ({ removed }) => removed ? "removed" : "absent",
      (error: Error) => error.message,
    );
    expect(result).toMatch(same ? /before uninstalling/u : /^removed$/u);
    expect(await access(target).then(() => true, () => false)).toBe(same);
  });

  it("rejects an undeclared managed file given by explicit path", async () => {
    await writeFile(config, "");
    await expect(installAgentLayerInstructions(path, { projectDir })).rejects.toThrow("unique nonnegative order");
    await expect(access(path)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("preserves a managed file given by explicit path until its declaration is removed", async () => {
    await writeFile(config, declaration);
    await installAgentLayerInstructions(path);
    const before = await readFile(path, "utf8");
    await expect(uninstallAgentLayerInstructions(path, { projectDir })).rejects.toThrow("before uninstalling");
    await expect(uninstallAgentLayerInstructions(relative(process.cwd(), path))).rejects.toThrow("before uninstalling");
    expect(await readFile(path, "utf8")).toBe(before);
    expect(await readFile(config, "utf8")).toBe(declaration);

    await writeFile(config, "");
    expect((await doctorAgentLayerInstructions(path)).status).toBe("broken");
    expect((await doctorAgentLayerInstructions(path, { projectDir })).missingPaths).toEqual([]);
    expect((await uninstallAgentLayerInstructions(path)).removed).toBe(true);
  });

  it.each(["TokenJuice.md", "ＴＯＫＥＮＪＵＩＣＥ.md"])("preserves an undeclared file named %s", async (name) => {
    const dir = join(projectDir, ".agent-layer", "instructions");
    const other = join(dir, name);
    await mkdir(dir);
    await writeFile(other, "project guidance\n", { flag: "wx" });
    await writeFile(config, declaration);
    await expect(installAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("conflicting filename");
    const report = await doctorAgentLayerInstructions(undefined, { projectDir });
    expect(report.status).toBe("broken");
    expect(report.issues.join(" ")).toContain("conflicting filename");
    await writeFile(config, "");
    // A case-sensitive filesystem reports the exact name absent. Other volumes may resolve it to the conflicting file.
    const outcome = await uninstallAgentLayerInstructions(undefined, { projectDir }).then(
      (result) => result.removed ? "removed" : "absent",
      (error: Error) => error.message,
    );
    expect(outcome).toMatch(/^(?:absent$|Resolve the conflicting filename)/u);
    expect(await readFile(other, "utf8")).toBe("project guidance\n");
    expect(await readdir(dir)).toEqual([name]);
  });

  it.each(["TokenJuice.md", "ＴＯＫＥＮＪＵＩＣＥ.md"])("rejects a conflicting explicit name %s", async (name) => {
    const other = join(projectDir, ".agent-layer", "instructions", name);
    await writeFile(config, declaration);
    await expect(installAgentLayerInstructions(other, { projectDir })).rejects.toThrow("exact filename");
    await expect(access(other)).rejects.toMatchObject({ code: "ENOENT" });
    await installAgentLayerInstructions(path);
    await expect(doctorAgentLayerInstructions(other)).rejects.toThrow("exact filename");
    await expect(uninstallAgentLayerInstructions(other)).rejects.toThrow("exact filename");
    expect(await readFile(path, "utf8")).toContain("tokenjuice wrap");
  });

  it.skipIf(process.platform === "win32")("checks project declarations through an instruction directory alias", async () => {
    const dir = join(projectDir, ".agent-layer", "instructions");
    const alias = join(projectDir, "guidance");
    await mkdir(dir);
    await symlink(dir, alias, "dir");
    const target = join(alias, "tokenjuice.md");
    await writeFile(config, "");
    await expect(installAgentLayerInstructions(target)).rejects.toThrow("unique nonnegative order");
    await writeFile(config, declaration);
    await installAgentLayerInstructions(target, { projectDir });
    const original = await readFile(path, "utf8");
    await expect(uninstallAgentLayerInstructions(target)).rejects.toThrow("before uninstalling");
    await writeFile(config, "");
    expect((await doctorAgentLayerInstructions(target)).status).toBe("broken");
    expect(await readFile(path, "utf8")).toBe(original);
  });

  it.skipIf(process.platform === "win32")("follows the actual parent of an aliased directory", async () => {
    const nested = join(projectDir, ".agent-layer", "instructions", "nested");
    const alias = join(projectDir, "guidance");
    await mkdir(nested, { recursive: true });
    await symlink(nested, alias, "dir");
    const target = `${alias}/../tokenjuice.md`;

    await writeFile(config, "", { flag: "wx" });
    await expect(installAgentLayerInstructions(target)).rejects.toThrow("unique nonnegative order");
    await writeFile(config, declaration);
    await installAgentLayerInstructions(undefined, { projectDir });
    const before = await readFile(path, "utf8");
    await expect(uninstallAgentLayerInstructions(target)).rejects.toThrow("before uninstalling");
    expect(await readFile(path, "utf8")).toBe(before);
    await writeFile(config, "");
    expect((await doctorAgentLayerInstructions(target)).status).toBe("broken");
  });

  async function shareInstructions() {
    const other = join(projectDir, "second");
    const otherRoot = join(other, ".agent-layer");
    const otherDir = join(otherRoot, "instructions");
    const otherConfig = join(otherRoot, "config.toml");
    await mkdir(otherDir, { recursive: true });
    await writeFile(join(otherRoot, "al.version"), "1.9.5\n");
    await symlink(otherDir, join(projectDir, ".agent-layer", "instructions"), "dir");
    return { other, otherConfig };
  }

  it.skipIf(process.platform === "win32")("preserves a shared file when 1.x cannot sync the directory", async () => {
    const { other, otherConfig } = await shareInstructions();
    await writeFile(config, declaration);
    await writeFile(otherConfig, declaration);
    await installAgentLayerInstructions(undefined, { projectDir: other });
    const before = await readFile(path, "utf8");

    await writeFile(otherConfig, "");
    await expect(uninstallAgentLayerInstructions(path)).rejects.toThrow("unlinked directories");
    expect((await doctorAgentLayerInstructions(path, { projectDir: other })).status).toBe("broken");
    await expect(installAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("unlinked directories");
    await writeFile(config, "");
    await writeFile(otherConfig, declaration);
    await expect(uninstallAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("unlinked directories");
    await writeFile(join(other, ".agent-layer", "al.version"), "0.9.1\n");
    await expect(uninstallAgentLayerInstructions(path)).rejects.toThrow("unlinked directories");
    expect(await readFile(path, "utf8")).toBe(before);
  });

  it.skipIf(process.platform === "win32")("checks the linked project's initialization before installing", async () => {
    const { otherConfig } = await shareInstructions();
    await writeFile(join(projectDir, ".agent-layer", "al.version"), "0.9.1\n");
    await writeFile(otherConfig, declaration);
    await expect(installAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("not initialized");
    expect((await doctorAgentLayerInstructions(undefined, { projectDir })).missingPaths).toContain(config);
    await expect(access(path)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it.skipIf(process.platform === "win32")("honors a 1.x declaration reached through a legacy project", async () => {
    const { otherConfig } = await shareInstructions();
    await writeFile(join(projectDir, ".agent-layer", "al.version"), "0.9.1\n");
    await writeFile(config, "");
    await writeFile(otherConfig, declaration);
    await installAgentLayerInstructions(undefined, { projectDir });
    expect((await doctorAgentLayerInstructions(path)).status).toBe("ok");
    await expect(uninstallAgentLayerInstructions(path)).rejects.toThrow("before uninstalling");
    await writeFile(otherConfig, "");
    await expect(installAgentLayerInstructions(path)).rejects.toThrow("unique nonnegative order");
    expect((await uninstallAgentLayerInstructions(undefined, { projectDir })).removed).toBe(true);
  });

  it("manages a custom path when the default project has no usable instruction directory", async () => {
    const other = join(projectDir, "other");
    await mkdir(other);
    await writeFile(join(other, ".agent-layer"), "project notes\n", { flag: "wx" });
    const options = { projectDir: other };
    const custom = join(other, "notes", "tokenjuice.md");
    await installAgentLayerInstructions(custom, options);
    expect((await doctorAgentLayerInstructions(custom, options)).status).toBe("ok");
    expect((await uninstallAgentLayerInstructions(custom, options)).removed).toBe(true);
    await expect(installAgentLayerInstructions(undefined, options)).rejects.toThrow(/ENOTDIR|not initialized/u);
    expect(await readFile(join(other, ".agent-layer"), "utf8")).toBe("project notes\n");
  });

  it.skipIf(process.platform === "win32" || process.getuid?.() === 0)(
    "keeps an unrelated custom file usable when the default project is inaccessible",
    async () => {
      const root = join(projectDir, ".agent-layer");
      const custom = join(projectDir, "notes", "tokenjuice.md");
      await writeFile(config, declaration);
      try {
        await chmod(root, 0);
        await installAgentLayerInstructions(custom, { projectDir });
        expect((await doctorAgentLayerInstructions(custom, { projectDir })).status).toBe("ok");
        expect((await uninstallAgentLayerInstructions(custom, { projectDir })).removed).toBe(true);
        await expect(installAgentLayerInstructions(undefined, { projectDir })).rejects.toMatchObject({ code: "EACCES" });
        await expect(installAgentLayerInstructions(path)).rejects.toMatchObject({ code: "EACCES" });
      } finally {
        await chmod(root, 0o700);
      }
      expect(await readFile(config, "utf8")).toBe(declaration);
    },
  );

  it("still manages a custom file separately from the declared instruction", async () => {
    const custom = join(projectDir, "extras", "tokenjuice.md");
    await writeFile(config, declaration);
    await installAgentLayerInstructions(custom, { projectDir });
    expect((await doctorAgentLayerInstructions(custom, { projectDir })).status).toBe("ok");
    expect((await uninstallAgentLayerInstructions(custom, { projectDir })).removed).toBe(true);
    await expect(access(path)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("keeps an empty uninstall path distinct from the project default", async () => {
    await writeFile(config, declaration);
    await installAgentLayerInstructions(undefined, { projectDir });
    await writeFile(config, "");
    const result = await uninstallAgentLayerInstructions("", { projectDir });
    expect(result).toMatchObject({ instructionsPath: "", removed: false });
    expect(await readFile(path, "utf8")).toContain("tokenjuice wrap");
  });

  it("protects a quoted selector through install and removal", async () => {
    const text = '[["instructions"."local"]]\n"selectors" = ["tokenjuice.md"]\n"order" = 0x28\n';
    await writeFile(config, text);
    await installAgentLayerInstructions(undefined, { projectDir });
    expect((await doctorAgentLayerInstructions(undefined, { projectDir })).status).toBe("ok");
    await expect(uninstallAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("before uninstalling");
    expect(await readFile(config, "utf8")).toBe(text);
    expect(await readFile(path, "utf8")).toContain("tokenjuice wrap");
  });

  it.each(["", "abc", "latest", "1.x", "0.9.1 garbage", "2.0.0"])("protects a declared file with pin %j", async (pin) => {
    await writeFile(config, declaration);
    const version = join(projectDir, ".agent-layer", "al.version");
    await writeFile(version, "v1.9.5\n");
    await installAgentLayerInstructions(undefined, { projectDir });
    const before = await readFile(path, "utf8");
    await writeFile(version, pin);
    await expect(installAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("al.version");
    await expect(uninstallAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("al.version");
    expect((await doctorAgentLayerInstructions(undefined, { projectDir })).status).toBe("broken");
    expect(await readFile(path, "utf8")).toBe(before);
  });

  it("keeps the instruction if config.toml goes missing", async () => {
    await writeFile(config, declaration);
    await installAgentLayerInstructions(undefined, { projectDir });
    const before = await readFile(path, "utf8");
    await rm(config);
    await expect(uninstallAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("al doctor");
    await expect(uninstallAgentLayerInstructions(path)).rejects.toThrow("al doctor");
    expect((await doctorAgentLayerInstructions(path)).status).toBe("broken");
    expect(await readFile(path, "utf8")).toBe(before);
    await writeFile(config, "", { flag: "wx" });
    expect((await uninstallAgentLayerInstructions(path)).removed).toBe(true);
  });

  it.each([
    ["a single table", declaration.replace("[[instructions.local]]", "[instructions.local]")],
    ["a scalar selector", declaration.replace('["tokenjuice.md"]', '"tokenjuice.md"')],
    ["a filename list", '[instructions]\nlocal = ["tokenjuice.md"]\n'],
    ["a selector list", declaration.replace('"tokenjuice.md"', '"tokenjuice.md", "other.md"')],
    ["a malformed import", '[instructions.imports]\nselectors = ["other.md"]\norder = 5\n'],
  ])("reports the config error and preserves the file for %s", async (_, text) => {
    await writeFile(config, declaration);
    await installAgentLayerInstructions(undefined, { projectDir });
    const before = await readFile(path, "utf8");
    await writeFile(config, text);
    await expect(installAgentLayerInstructions(path)).rejects.toThrow("al doctor");
    await expect(uninstallAgentLayerInstructions(path)).rejects.toThrow("al doctor");
    expect((await doctorAgentLayerInstructions(path)).status).toBe("broken");
    expect(await readFile(path, "utf8")).toBe(before);
    expect(await readFile(config, "utf8")).toBe(text);
  });

  it("leaves the instruction in place if TOML cannot be parsed", async () => {
    await writeFile(config, declaration);
    await installAgentLayerInstructions(undefined, { projectDir });
    const before = await readFile(path, "utf8");
    await writeFile(config, declaration + "extra = [");
    await expect(installAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("al doctor");
    await expect(uninstallAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("al doctor");
    expect((await doctorAgentLayerInstructions(undefined, { projectDir })).status).toBe("broken");
    expect(await readFile(path, "utf8")).toBe(before);
  });

  it("checks both directions of the file and selector relationship", async () => {
    const text = "[[instructions.local]] # custom order\r\norder = 2_000\r\nselectors = [\r\n  'tokenjuice.md',\r\n]\r\n";
    await writeFile(config, text);
    const doctor = () => doctorAgentLayerInstructions(undefined, { projectDir });
    expect((await doctor()).status).toBe("broken");
    await installAgentLayerInstructions(undefined, { projectDir });
    expect((await doctor()).status).toBe("ok");
    await expect(uninstallAgentLayerInstructions(undefined, { projectDir })).rejects.toThrow("before uninstalling");
    expect(await readFile(config, "utf8")).toBe(text);
    await writeFile(config, "# declaration removed\n");
    expect((await doctor()).status).toBe("broken");
    expect((await uninstallAgentLayerInstructions(undefined, { projectDir })).removed).toBe(true);
    expect((await doctor()).status).toBe("disabled");
    expect(await readFile(config, "utf8")).toBe("# declaration removed\n");
  });
});
