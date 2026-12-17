import { build } from "esbuild";

const runtimes = [
  { entry: "pi/extension/runtime", target: "node20" },
  { entry: "omp/extension", target: "node20" },
  { entry: "omo/extension/runtime", target: "node22", logLevel: "warning" },
  { entry: "opencode/extension/runtime", target: "node20" },
  { entry: "mimo-code/extension/runtime", target: "node22" },
  { entry: "opencode/v2/runtime", target: "node22", output: "opencode/v2/bundle/index" },
  { entry: "deveco/extension/runtime", target: "node20" },
];

for (const { entry, target, output = entry, logLevel = "info" } of runtimes) {
  await build({
    entryPoints: [`src/hosts/${entry}.ts`],
    outfile: `dist/hosts/${output}.js`,
    bundle: true,
    format: "esm",
    platform: "node",
    target,
    logLevel,
  });
}
