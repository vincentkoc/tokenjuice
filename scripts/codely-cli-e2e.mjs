#!/usr/bin/env node

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

assert.ok(process.argv[2], "pass the path to the Codely CLI executable");
const host = resolve(process.argv[2]);
const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const root = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-codely-")));
const cwd = join(root, "project");
const env = {
  HOME: join(root, "home"),
  PATH: [dirname(process.execPath), dirname(host), "/usr/bin", "/bin"].join(":"),
  SHELL: "/bin/bash",
  XDG_CONFIG_HOME: join(root, "config"),
  CODELY_CLI_SYSTEM_SETTINGS_PATH: join(root, "system.json"),
  TOKENJUICE_STATS: "0",
  DO_NOT_TRACK: "1",
};

function run(binary, args, expectedStatus = 0) {
  const child = spawnSync(binary, args, { cwd, env, encoding: "utf8", timeout: 30_000, stdio: ["ignore", "pipe", "pipe"] });
  if (child.error) throw child.error;
  assert.equal(child.status, expectedStatus, `unexpected ${args[0]} status (${child.signal ?? "exited"})`);
  return child.stdout;
}

// One-shot mode runs real shell tools without a model turn. Only fixed commands
// against this fixture use the host's permissive test mode.
function invoke(command, mode = "yolo") {
  return JSON.parse(run(host, [
    "tool", "invoke", "run_shell_command", "--input-json", JSON.stringify({ command }),
    "--output-format", "json", "--approval-mode", mode,
  ], mode === "yolo" ? 0 : 1));
}

function output(command, modified, exitCode = 0) {
  const { response, receipt } = invoke(command);
  assert.equal(receipt.commandOutcome.exitCode, exitCode);
  assert.equal(receipt.commandOutcome.succeeded, exitCode === 0);
  assert.equal(response.includes("modified by a hook"), modified);
  const start = response.indexOf("\nOutput:\n");
  const end = response.lastIndexOf(`\nExit Code: ${exitCode}`);
  assert.ok(start >= 0 && end > start, "missing Codely output envelope");
  return response.slice(start + "\nOutput:\n".length, end);
}

try {
  await mkdir(cwd);
  await mkdir(env.HOME);
  const version = run(host, ["--version"]).trim();
  assert.equal(version, "1.0.0-rc.82");
  await mkdir(join(cwd, "fixtures"));
  const names = Array.from({ length: 80 }, (_, n) => `fixtures/example-${n}.txt`);
  await Promise.all(names.map((name) => writeFile(join(cwd, name), "example\n")));
  await writeFile(join(cwd, "exact text"), names.join("\n") + "\n\n  end\n");
  const listing = "find fixtures -type f";
  const read = "cat 'exact text'";
  const before = output(listing, false);
  assert.deepEqual(before.split("\n").sort(), [...names].sort());
  const exact = output(read, false);
  assert.ok(exact.includes("\n\n  end"));

  run(process.execPath, [cli, "install", "codely-cli", "--local"]);
  for (const mode of ["default", "auto_edit"]) {
    const denied = invoke("printf %s fixture-check", mode);
    assert.equal(denied.error?.type, "policy_violation");
    assert.match(denied.response, /denied by policy after hook modification/u);
  }
  const compact = output(listing, true);
  assert.ok(compact.includes("80 matches") && compact.length < before.length);
  assert.equal(output(read, true), exact);
  const quote = (value) => "'" + value.replaceAll("'", "'\\''") + "'";
  assert.equal(output(`${quote(process.execPath)} ${quote(cli)} wrap --raw -- ${listing}`, false), before);
  const failure = "for i in {1..120}; do echo failure-$i; done; echo error-marker >&2; exit 7";
  const failed = output(failure, true, 7).split("\n");
  for (let i = 1; i <= 120; i++) assert.ok(failed.includes(`failure-${i}`));
  assert.ok(failed.includes("error-marker"));

  run(process.execPath, [cli, "uninstall", "codely-cli"]);
  assert.equal(output(listing, false), before);
  console.log(JSON.stringify({ ok: true, host: "codely-cli", version, mode: "one-shot" }));
} finally {
  await rm(root, { recursive: true, force: true });
}
