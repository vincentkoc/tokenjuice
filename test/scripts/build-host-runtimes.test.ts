import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

it("bundles each extension at its installed host path", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "tokenjuice-host-build-"));
  const script = fileURLToPath(new URL("../../scripts/build-host-runtimes.mjs", import.meta.url));
  const entries = [
    "pi/extension/runtime", "omp/extension", "omo/extension/runtime",
    "opencode/extension/runtime", "mimo-code/extension/runtime",
    "opencode/v2/runtime", "deveco/extension/runtime",
  ];
  try {
    for (const entry of entries) {
      const source = join(cwd, "src/hosts", `${entry}.ts`);
      await mkdir(dirname(source), { recursive: true });
      await writeFile(source, `export default "fixture:${entry}";`);
    }
    execFileSync(process.execPath, [script], { cwd, stdio: "pipe" });
    for (const entry of entries) {
      const output = entry === "opencode/v2/runtime" ? "opencode/v2/bundle/index" : entry;
      const bundle = await readFile(join(cwd, "dist/hosts", `${output}.js`), "utf8");
      expect(bundle).toContain(`fixture:${entry}`);
    }
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
