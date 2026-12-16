import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const generator = fileURLToPath(new URL("../../scripts/generate-builtin-rules.mjs", import.meta.url));

it("only adds the new rule's lines and reports ambiguous import names", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "tokenjuice-generate-"));
  const dir = join(cwd, "src", "rules", "build");
  const output = join(cwd, "src", "core", "builtin-rules.generated.ts");
  const generate = () => execFileSync(process.execPath, [generator], { cwd, stdio: "pipe" });
  try {
    await mkdir(dir, { recursive: true });
    await mkdir(join(cwd, "src", "core"));
    await writeFile(join(dir, "go-build.json"), "{}");
    generate();
    const before = await readFile(output, "utf8");

    await writeFile(join(dir, "cargo.json"), "{}");
    generate();
    const lines = (await readFile(output, "utf8")).split("\n");
    expect(lines.filter((line) => line.includes("build/cargo.json"))).toHaveLength(2);
    expect(lines.filter((line) => !line.includes("build/cargo.json")).join("\n")).toBe(before);

    await writeFile(join(dir, "go_build.json"), "{}");
    expect(generate).toThrow(/Conflicting rule imports/u);
    expect(await readFile(output, "utf8")).toBe(lines.join("\n"));
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
