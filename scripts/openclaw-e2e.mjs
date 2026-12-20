#!/usr/bin/env node

import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner } from "./e2e-process.mjs";

assert.ok(process.argv[2] && process.argv[3], "pass OpenClaw's openclaw.mjs and the @openclaw/tokenjuice package directory");
const host = resolve(process.argv[2]);
const pluginDir = resolve(process.argv[3]);
const source = fileURLToPath(new URL("..", import.meta.url));
const readPackage = async (dir) => JSON.parse(await readFile(join(dir, "package.json"), "utf8"));
const hostPackage = await readPackage(dirname(host));
const pluginPackage = await readPackage(pluginDir);
assert.equal(hostPackage.name, "openclaw");
assert.equal(pluginPackage.name, "@openclaw/tokenjuice");
assert.equal(hostPackage.version, "2026.12.16");
assert.equal(pluginPackage.version, hostPackage.version);
const root = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-openclaw-e2e-")));
const project = join(root, "project");
const home = join(root, "home");
const config = join(root, "settings.json");
const env = {
  PATH: `${dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`,
  HOME: home,
  OPENCLAW_HOME: home,
  OPENCLAW_CONFIG_PATH: config,
  OPENCLAW_STATE_DIR: join(home, ".openclaw"),
  XDG_CONFIG_HOME: join(home, ".config"),
  XDG_DATA_HOME: join(home, ".local/share"),
  XDG_STATE_HOME: join(home, ".local/state"),
  XDG_CACHE_HOME: join(home, ".cache"),
  SHELL: "/bin/bash",
  TMPDIR: join(root, "tmp"),
  NO_COLOR: "1",
  NO_PROXY: "127.0.0.1,localhost",
  no_proxy: "127.0.0.1,localhost",
  TOKENJUICE_STATS: "0",
  TOKENJUICE_ARTIFACT_DIR: join(root, "artifacts"),
  DO_NOT_TRACK: "1",
};
const run = createProcessRunner({ cwd: project, env });
const quote = (value) => `'${value.replaceAll("'", "'\\''")}'`;
const cli = join(source, "dist/cli/main.js");
const cases = [
  { id: "listing", command: "find fixtures -type f" },
  { id: "exact", command: "cat exact.txt" },
  { id: "raw", command: `${quote(process.execPath)} ${quote(cli)} wrap --raw -- find fixtures -type f` },
  { id: "failure", command: "printf 'failure-stderr\\n' >&2; exit 7" },
];
let serverError;
let requests = 0;
const observed = new Map();
const server = createServer(async (request, response) => {
  try {
    assert.equal(request.url, "/v1/chat/completions");
    let body = "";
    for await (const chunk of request) body += chunk;
    const payload = JSON.parse(body);
    requests++;
    assert.ok(requests <= cases.length + 1);
    // A later request may contain a rewritten version of the same tool result.
    const previous = cases[requests - 2];
    if (previous) {
      const replies = payload.messages.filter(m => m.role === "tool" && m.tool_call_id === previous.id);
      assert.equal(replies.length, 1, `expected one ${previous.id} result in the next model request`);
      const [reply] = replies;
      assert.equal(typeof reply.content, "string");
      observed.set(previous.id, reply.content);
    }
    const next = cases[requests - 1];
    const shell = payload.tools?.find(t => t.function.name === "exec" || t.function.name === "bash");
    if (next) assert.ok(shell, "OpenClaw must expose its shell tool");
    const delta = next
      ? { role: "assistant", tool_calls: [{
          index: 0, id: next.id, type: "function",
          function: { name: shell.function.name, arguments: JSON.stringify({ command: next.command }) },
        }] }
      : { role: "assistant", content: "fixture complete" };
    response.writeHead(200, { "Content-Type": "text/event-stream" });
    for (const [value, finish] of [[delta, null], [{}, next ? "tool_calls" : "stop"]]) {
      response.write("data: " + JSON.stringify({
        id: "fixture", object: "chat.completion.chunk", created: 1, model: "fixture",
        choices: [{ index: 0, delta: value, finish_reason: finish }],
      }) + "\n\n");
    }
    response.end("data: [DONE]\n\n");
  } catch (error) {
    serverError ??= error;
    response.writeHead(400).end("invalid fixture request");
  }
});

try {
  await mkdir(home, { recursive: true });
  await mkdir(env.TMPDIR);
  await mkdir(join(project, "fixtures"), { recursive: true });
  await Promise.all(Array.from({ length: 80 }, (_, i) => writeFile(join(project, "fixtures", `item-${i}.txt`), "data\n")));
  const exact = Array.from({ length: 80 }, (_, i) => `source line ${i}`).join("\n");
  await writeFile(join(project, "exact.txt"), "  " + exact + "\n");
  await new Promise(ready => server.listen(0, "127.0.0.1", ready));

  // Stage the published middleware with this build in place of its bundled library.
  const plugin = join(root, "tokenjuice");
  await mkdir(plugin);
  for (const part of ["dist", "openclaw.plugin.json", "package.json"]) {
    await cp(join(pluginDir, part), join(plugin, part), { recursive: true });
  }
  const dep = join(plugin, "node_modules/tokenjuice");
  await mkdir(dep, { recursive: true });
  for (const part of ["package.json", "dist"]) {
    await cp(join(source, part), join(dep, part), { recursive: true });
  }

  async function session(enabled) {
    requests = 0;
    observed.clear();
    await writeFile(config, JSON.stringify({
      logging: { file: join(root, "openclaw.log") },
      models: { mode: "replace", providers: { fixture: {
        baseUrl: `http://127.0.0.1:${server.address().port}/v1`,
        api: "openai-completions",
        apiKey: "fixture-no-secret",
        models: [{ id: "fixture", name: "fixture", input: ["text"], contextWindow: 128000, maxTokens: 4096 }],
      } } },
      agents: { defaults: { model: { primary: "fixture/fixture" }, workspace: project, skipBootstrap: true } },
      tools: { allow: ["exec"] },
      plugins: { allow: ["tokenjuice"], load: { paths: [plugin] }, entries: { tokenjuice: { enabled } } },
    }));
    const result = await run(process.execPath, [
      host, "agent", "exec", "Run the fixture tools.", "--cwd", project, "--config", config,
      "--code-mode", "direct", "--model", "fixture/fixture", "--timeout", "90", "--json",
    ], 240_000);
    if (serverError) throw serverError;
    // OpenClaw can finish the turn with unmodified output after a plugin load error.
    assert.doesNotMatch(result.stderr, /tokenjuice failed during load/iu);
    assert.doesNotMatch(result.stderr, /CLI cleanup failed|Spawn broker cleanup failed/iu);
    const receipt = JSON.parse(result.stdout);
    assert.equal(receipt.ok, true);
    assert.equal(receipt.final, "fixture complete");
    assert.equal(requests, cases.length + 1);
    assert.equal(observed.size, cases.length);
    for (const { id } of cases) assert.equal(typeof observed.get(id), "string");
    return Object.fromEntries(observed);
  }
  const baseline = await session(false);
  const active = await session(true);
  const files = baseline.listing.match(/fixtures\/item-\d+\.txt/gu) ?? [];
  assert.equal(files.length, 80);
  assert.deepEqual(new Set(files), new Set(Array.from({ length: 80 }, (_, i) => `fixtures/item-${i}.txt`)));
  assert.doesNotMatch(baseline.listing, /tokenjuice compacted/u);
  assert.match(active.listing, /80 matches/u);
  assert.match(active.listing, /\[tokenjuice compacted bash output\]/u);
  assert.ok(active.listing.length < baseline.listing.length);
  // Compare with the host's own whitespace and exit-code formatting.
  assert.equal(baseline.exact, exact);
  assert.equal(baseline.raw, baseline.listing);
  assert.match(baseline.failure, /failure-stderr[\s\S]*exited with code 7/u);
  for (const id of ["exact", "raw", "failure"]) assert.equal(active[id], baseline[id], id);
  assert.deepEqual(await session(false), baseline, "disabling the plugin must restore all native results");
  console.log(JSON.stringify({
    ok: true, host: hostPackage.version, plugin: pluginPackage.version, sessions: 3, callsPerSession: requests,
    listing: [baseline.listing.length, active.listing.length], unchanged: ["exact", "raw", "failure"],
  }));
} finally {
  server.closeAllConnections();
  await new Promise(resolveClose => server.close(resolveClose));
  await rm(root, { recursive: true, force: true });
}
