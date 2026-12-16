#!/usr/bin/env node

import assert from "node:assert/strict";
import { lstat, mkdir, mkdtemp, readFile, realpath, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner, removeReadOnlyFixture } from "./e2e-process.mjs";

const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const marker = "Keep this existing project instruction.";
const providers = ["AGENTS.md", "CLAUDE.md"];
const hosts = [
  ["agentinit", "1.28.0", "AGENTS.md"],
  ["agentloom", "0.1.13", ".agents/rules/tokenjuice-agentloom.md"],
  ["agentsge", "0.2.1", ".agents/rules/tokenjuice-agentsge.md"],
];
assert.equal(process.argv.length, 2 + hosts.length, "pass the npm executables for agentinit, agentloom and agentsge");

function check(text, installed) {
  for (const command of ["tokenjuice wrap -- <command>", "tokenjuice wrap --raw -- <command>"]) {
    assert.equal(text.split(command).length - 1, installed ? 1 : 0, command);
  }
}

for (const [i, [host, version, source]] of hosts.entries()) {
  const binary = resolve(process.argv[2 + i]);
  const home = await realpath(await mkdtemp(join(tmpdir(), `tokenjuice-${host}-sync-`)));
  try {
    const cwd = join(home, "project");
    const env = {
      HOME: home,
      TMPDIR: join(home, "tmp"),
      XDG_CONFIG_HOME: join(home, ".config"),
      XDG_DATA_HOME: join(home, ".local", "share"),
      XDG_STATE_HOME: join(home, ".local", "state"),
      XDG_CACHE_HOME: join(home, ".cache"),
      PATH: [dirname(process.execPath), "/usr/bin", "/bin"].join(":"),
      SHELL: "/bin/bash",
      GIT_CONFIG_GLOBAL: "/dev/null",
      GIT_CONFIG_NOSYSTEM: "1",
      AGENTLOOM_DISABLE_UPDATE_NOTIFIER: "1",
      AGENTLOOM_DISABLE_MANAGE_AGENTS_PROMPT: "1",
      DO_NOT_TRACK: "1",
      TOKENJUICE_STATS: "off",
      CI: "1",
      NO_COLOR: "1",
      TERM: "dumb",
    };
    await mkdir(cwd);
    await mkdir(env.TMPDIR);
    const run = createProcessRunner({ cwd, env });
    const native = (...args) => run(binary, args);
    const read = (file) => readFile(join(cwd, file), "utf8");
    const write = (file, text) => writeFile(join(cwd, file), text);
    const absent = (file) => assert.rejects(lstat(join(cwd, file)), { code: "ENOENT" });
    const tj = async (action) => JSON.parse((await run(process.execPath, [cli, action, host, "--format", "json"])).stdout);
    const pkg = JSON.parse(await readFile(join(dirname(await realpath(binary)), "..", "package.json"), "utf8"));
    assert.equal(pkg.name, host);
    assert.equal(pkg.version, version);
    // The published agentsge 0.2.1 executable still identifies itself as 0.2.0.
    assert.equal((await native("--version")).stdout.trim(), host === "agentsge" ? "0.2.0" : version);
    await run("git", ["init", "-q", "-b", "main"]);

    const existing = ".agents/rules/existing.md";
    const syncLoom = () => native("sync", "--local", "--providers", "claude,cursor,codex", "--yes");
    if (host === "agentinit") {
      await write(source, marker + "\n");
    } else if (host === "agentloom") {
      await mkdir(join(cwd, ".agents", "rules"), { recursive: true });
      await write(existing, `---\nname: existing\ndescription: Existing rule\nalwaysApply: true\n---\n\n${marker}\n`);
      await syncLoom();
      for (const name of providers) {
        await absent(name);
        await write(name, "Keep this provider note.\n");
      }
    } else {
      await native("init");
      await write(existing, marker + "\n");
    }

    for (const phase of ["baseline", "install", "uninstall"]) {
      const installed = phase === "install";
      if (installed) await tj("install");
      if (phase === "uninstall") assert.equal((await tj("uninstall")).removed, true);
      assert.equal((await tj("doctor")).status, installed ? "ok" : "disabled");
      if (host === "agentinit") {
        await native("sync", "--agent", "claude");
        for (const name of providers) {
          const text = await read(name);
          assert.ok(text.includes(marker));
          check(text, installed);
        }
        continue;
      }
      if (installed) check(await read(source), true);
      else await absent(source);
      if (host === "agentloom") {
        await syncLoom();
        for (const name of providers) {
          const text = await read(name);
          assert.ok(text.includes("Keep this provider note."));
          assert.ok(text.includes(marker));
          check(text, installed);
        }
        const rule = ".cursor/rules/tokenjuice-agentloom.mdc";
        if (installed) check(await read(rule), true);
        else await absent(rule);
        assert.ok((await read(".cursor/rules/existing.mdc")).includes(marker));
      } else {
        await native("sync");
        for (const name of [...providers, ".cursorrules", "GEMINI.md"]) {
          const text = await read(name);
          assert.ok(text.includes(".agents/rules/"), name);
          check(text, false);
        }
      }
      assert.ok((await read(existing)).includes(marker));
    }
  } finally {
    await removeReadOnlyFixture(home);
  }
}
console.log(JSON.stringify({ ok: true, generators: Object.fromEntries(hosts) }));
