#!/usr/bin/env node

import assert from "node:assert/strict";
import { constants } from "node:fs";
import { appendFile, lstat, mkdir, mkdtemp, open, readFile, realpath, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner, removeReadOnlyFixture } from "./e2e-process.mjs";

const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const marker = "Keep this project instruction through regeneration.";
const hosts = [
  ["aether", "aether 0.10.19", ".aether/tokenjuice.md"],
  ["agent-layer", "v1.10.0", ".agent-layer/instructions/tokenjuice.md"],
  ["agentsmesh", "agentsmesh v0.44.0", ".agentsmesh/rules/tokenjuice.md"],
  ["ruler", "0.3.46", ".ruler/tokenjuice.md"],
];
assert.equal(process.argv.length, 2 + hosts.length, "pass paths to aether, al, agentsmesh and ruler");

async function prepare(host, cwd, native) {
  const generated = async (...args) => {
    await native(...args);
    return await readFile(join(cwd, "AGENTS.md"), "utf8");
  };
  if (host === "aether") {
    await native("settings", "init", "--project", "--provider", "anthropic", "--preset", "minimal");
    await writeFile(join(cwd, ".aether", "SYSTEM.md"), marker + "\n");
    return { render: async () => (await native("show-prompt", "-a", "Default")).stdout };
  }
  if (host === "agent-layer") {
    await native("init", "--no-wizard");
    const dir = join(cwd, ".agent-layer");
    const config = join(dir, "config.toml");
    const entry = (file, order) => `\n[[instructions.local]]\nselectors = ["${file}"]\norder = ${order}\n`;
    await mkdir(join(dir, "instructions"), { recursive: true });
    await writeFile(join(dir, "instructions", "existing.md"), marker + "\n");
    await appendFile(config, entry("existing.md", 30));
    const original = await readFile(config, "utf8");
    const declared = original + entry("tokenjuice.md", 40);
    return {
      render: () => generated("sync"),
      beforeInstall: () => writeFile(config, declared),
      beforeRemoval: async () => {
        assert.equal(await readFile(config, "utf8"), declared);
        await writeFile(config, original);
      },
    };
  }
  if (host === "agentsmesh") {
    const target = ["--targets", "codex-cli", "--json"];
    await native("init", ...target);
    await appendFile(join(cwd, ".agentsmesh", "rules", "_root.md"), "\n" + marker + "\n");
    return { render: () => generated("generate", ...target) };
  }
  assert.equal(host, "ruler");
  await mkdir(join(cwd, ".ruler"));
  await writeFile(join(cwd, ".ruler", "existing.md"), marker + "\n");
  return {
    render: () => generated("apply", "--agents", "codex", "--no-mcp", "--no-skills",
      "--no-subagents", "--no-backup", "--local-only"),
  };
}

function checkGuidance(text, installed) {
  assert.ok(text.includes(marker), "expected the original project instruction");
  for (const command of ["tokenjuice wrap -- <command>", "tokenjuice wrap --raw -- <command>"]) {
    assert.equal(text.includes(command), installed, command);
  }
}

async function readInstalledInstructions(path) {
  const file = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
  try {
    const metadata = await file.stat();
    assert.ok(metadata.isFile(), "expected a regular instruction file");
    if (constants.O_NOFOLLOW === undefined) {
      const entry = await lstat(path);
      assert.ok(entry.isFile() && entry.dev === metadata.dev && entry.ino === metadata.ino);
    }
    return await file.readFile();
  } finally {
    await file.close();
  }
}

for (const [i, [host, version, source]] of hosts.entries()) {
  const binary = resolve(process.argv[2 + i]);
  const home = await realpath(await mkdtemp(join(tmpdir(), `tokenjuice-${host}-generation-`)));
  try {
    const cwd = join(home, "project");
    const env = {
      HOME: home,
      PATH: [dirname(process.execPath), "/usr/bin", "/bin"].join(":"),
      TMPDIR: join(home, "tmp"),
      XDG_CONFIG_HOME: join(home, ".config"),
      XDG_DATA_HOME: join(home, ".local", "share"),
      XDG_CACHE_HOME: join(home, ".cache"),
      XDG_STATE_HOME: join(home, ".local", "state"),
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_CONFIG_GLOBAL: "/dev/null",
      SHELL: "/bin/bash",
      TERM: "dumb",
      LANG: "en_US.UTF-8",
      NO_COLOR: "1",
      CI: "1",
      DO_NOT_TRACK: "1",
      TOKENJUICE_STATS: "off",
    };
    await mkdir(cwd);
    await mkdir(env.TMPDIR);
    const run = createProcessRunner({ cwd, env });
    const native = (...args) => run(binary, args);
    const tj = async action => JSON.parse((await run(process.execPath, [cli, action, host, "--format", "json"])).stdout);
    assert.equal((await native("--version")).stdout.trim(), version);
    await run("git", ["init", "-q", "-b", "main"]);
    const project = await prepare(host, cwd, native);
    checkGuidance(await project.render(), false);
    await project.beforeInstall?.();
    await tj("install");
    const path = join(cwd, source);
    const installed = await readInstalledInstructions(path);
    assert.equal((await tj("doctor")).status, "ok");
    checkGuidance(await project.render(), true);
    await tj("install");
    assert.deepEqual(await readInstalledInstructions(path), installed, `${host} reinstall changed the instructions`);
    checkGuidance(await project.render(), true);
    await project.beforeRemoval?.();
    assert.equal((await tj("uninstall")).removed, true);
    await assert.rejects(lstat(path), { code: "ENOENT" });
    assert.equal((await tj("doctor")).status, "disabled");
    checkGuidance(await project.render(), false);
  } finally {
    await removeReadOnlyFixture(home);
  }
}
console.log(JSON.stringify({ ok: true, generators: Object.fromEntries(hosts) }));
