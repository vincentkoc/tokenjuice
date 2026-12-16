import { readFile } from "node:fs/promises";
import { build } from "esbuild";

// Keep the standalone release and offline npm package self-contained.
const license = await readFile("node_modules/smol-toml/LICENSE", "utf8");
await build({
  entryPoints: ["src/hosts/agent-layer/declaration.ts"],
  outfile: "dist/hosts/agent-layer/declaration.js",
  external: ["../shared/instruction-file.js"],
  banner: { js: `/* smol-toml\n${license}\n*/` },
  bundle: true,
  format: "esm",
  platform: "node",
  target: "node22",
});
