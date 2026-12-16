import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const scripts = new URL("../../scripts/", import.meta.url);
const hasPython3 = spawnSync("python3", ["--version"], { stdio: "ignore" }).status === 0;

describe.skipIf(!hasPython3)("Python E2E verification", () => {
  for (const file of readdirSync(scripts).filter((name) => name.endsWith("-e2e.py"))) {
    it(`rejects disabled assertions before ${file} loads its dependencies`, () => {
      const result = spawnSync("python3", ["-B", "-I", "-S", "-O", fileURLToPath(new URL(file, scripts))], {
        encoding: "utf8",
        timeout: 10_000,
      });
      expect(result.status).toBe(1);
      expect(result.stdout).toBe("");
      expect(result.stderr).toContain("E2E verification requires Python assertions");
    });
  }
});
