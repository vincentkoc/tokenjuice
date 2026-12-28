import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const { version } = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
const name = "tokenjuice-deepseek-harness";
const tarball = fileURLToPath(new URL(`../release/${name}-${version}.tgz`, import.meta.url));
const integrity = `sha512-${createHash("sha512").update(await readFile(tarball)).digest("base64")}`;
const spec = `${name}@${version}`;

function npmView(packageSpec, field) {
  const result = spawnSync("npm", ["view", packageSpec, field, "--json"], { encoding: "utf8" });
  if (result.error) throw result.error;
  // npm may return no output for an explicit dist-tag that does not exist.
  if (result.status === 0 && field === "version" && !result.stdout.trim()) return undefined;
  if (result.status === 0) return JSON.parse(result.stdout);

  const lookup = result.stdout && JSON.parse(result.stdout);
  if (lookup?.error?.code === "E404") return undefined;
  throw new Error(`Could not check ${packageSpec} on npm: ${result.stderr.trim() || result.status}`);
}

function isNewerVersion(left, right) {
  const pattern = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;
  const leftParts = pattern.exec(left);
  const rightParts = pattern.exec(right);
  if (!leftParts || !rightParts) throw new Error("Could not compare npm release versions.");
  for (let i = 1; i <= 3; i++) {
    if (leftParts[i] !== rightParts[i]) return Number(leftParts[i]) > Number(rightParts[i]);
  }

  if (!leftParts[4] || !rightParts[4]) return !leftParts[4] && Boolean(rightParts[4]);
  const leftIds = leftParts[4].split(".");
  const rightIds = rightParts[4].split(".");
  for (let i = 0; i < Math.min(leftIds.length, rightIds.length); i++) {
    if (leftIds[i] === rightIds[i]) continue;
    const leftNumeric = /^\d+$/.test(leftIds[i]);
    const rightNumeric = /^\d+$/.test(rightIds[i]);
    if (leftNumeric && rightNumeric && leftIds[i].length !== rightIds[i].length) {
      return leftIds[i].length > rightIds[i].length;
    }
    if (leftNumeric !== rightNumeric) return rightNumeric;
    return leftIds[i] > rightIds[i];
  }
  return leftIds.length > rightIds.length;
}

const existing = npmView(spec, "dist.integrity");
if (existing !== undefined) {
  if (existing !== integrity) {
    throw new Error(`${spec} already exists with different package bytes.`);
  }
  console.log(`${spec} is already published with the same package bytes.`);
} else if (!process.argv.includes("--verify-existing")) {
  const channel = version.includes("-") ? "next" : "latest";
  const current = npmView(`${name}@${channel}`, "version");
  const tag = current && isNewerVersion(current, version) ? "historical" : channel;
  const publish = spawnSync("npm", ["publish", tarball, "--access", "public", "--provenance", "--tag", tag], {
    stdio: "inherit",
  });
  if (publish.error) throw publish.error;
  if (publish.status !== 0) throw new Error(`npm publish did not publish ${spec}.`);
}
