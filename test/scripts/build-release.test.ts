import { execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { promisify } from "node:util";
import { gunzipSync } from "node:zlib";

import { expect, it } from "vitest";

const execFileAsync = promisify(execFile);

it.skipIf(process.platform === "win32")("ships the CLI archive and matching DeepSeek npm bundle", async () => {
  const root = await mkdtemp(join(tmpdir(), "tokenjuice-archive-test-"));
  try {
    const script = join(root, "scripts", "build-release.mjs");
    await mkdir(join(root, "scripts"));
    await copyFile(new URL("../../scripts/build-release.mjs", import.meta.url), script);
    await mkdir(join(root, "dist", "cli"), { recursive: true });
    await writeFile(join(root, "dist", "cli", "main.js"), "console.log('hello');\n");
    await writeFile(join(root, "package.json"), JSON.stringify({ version: "1.2.3" }));
    await writeFile(join(root, "README.md"), "Readme\n");
    await writeFile(join(root, "LICENSE"), "License\n");
    const bundle = join(root, "dist", "hosts", "deepseek-harness", "bundle");
    await mkdir(bundle, { recursive: true });
    await writeFile(join(bundle, "package.json"), JSON.stringify({
      name: "tokenjuice-deepseek-harness",
      version: "1.2.3",
      dsh: { bundle: { patch: "./cordis.patch.yml" } },
    }));
    await writeFile(join(bundle, "cordis.patch.yml"), "[]\n");

    const env = { ...process.env };
    if (process.platform === "darwin") {
      // Set the attribute after staging. Copying the input file can drop it.
      await writeFile(join(root, "tar"), [
        "#!/bin/sh",
        "set -e",
        "/usr/bin/xattr -w org.tokenjuice.fixture example release/tokenjuice-v1.2.3/bin/tokenjuice",
        'exec /usr/bin/tar "$@"',
        "",
      ].join("\n"), { mode: 0o755 });
      env.PATH = `${root}${delimiter}${env.PATH ?? ""}`;
    }
    await execFileAsync(process.execPath, [script], { env, timeout: 25_000 });

    // macOS tar hides AppleDouble members when listing an archive.
    const archive = gunzipSync(await readFile(join(root, "release/tokenjuice-v1.2.3.tar.gz"))).toString("latin1");
    expect(archive).toContain("tokenjuice-v1.2.3/bin/tokenjuice");
    expect(archive).not.toContain("._tokenjuice");
    expect(archive).not.toContain("org.tokenjuice.fixture");
    const npmArchive = gunzipSync(await readFile(join(root, "release/tokenjuice-deepseek-harness-1.2.3.tgz"))).toString("latin1");
    expect(npmArchive).toContain("package/package.json");
    expect(npmArchive).toContain("package/cordis.patch.yml");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}, 30_000);
