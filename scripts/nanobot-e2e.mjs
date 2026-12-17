#!/usr/bin/env node

import assert from "node:assert/strict";
import { mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner } from "./e2e-process.mjs";

const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
assert.ok(process.argv[2], "pass the nanobot executable from nanobot-ai 0.5.1");
const host = resolve(process.argv[2]);
const root = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-nanobot-e2e-")));
const home = join(root, "home");
const bin = join(root, "bin");
const project = join(root, "project");
const config = join(root, "config.json");
const env = {
  PATH: [bin, dirname(process.execPath), "/usr/bin", "/bin", "/usr/sbin", "/sbin"].join(":"),
  HOME: home,
  XDG_CONFIG_HOME: join(home, ".config"),
  XDG_DATA_HOME: join(home, ".local/share"),
  XDG_STATE_HOME: join(home, ".local/state"),
  XDG_CACHE_HOME: join(home, ".cache"),
  NANOBOT_WORKSPACE: project,
  SHELL: "/bin/bash",
  TMPDIR: join(root, "tmp"),
  TERM: "dumb",
  NO_COLOR: "1",
  NO_PROXY: "localhost,127.0.0.1",
  no_proxy: "localhost,127.0.0.1",
  TOKENJUICE_STATS: "0",
  TOKENJUICE_ARTIFACT_DIR: join(root, "artifacts"),
  DO_NOT_TRACK: "1",
  LANG: "en_US.UTF-8",
};
const run = createProcessRunner({ cwd: project, env });
const quote = (value) => `'${value.replaceAll("'", "'\\''")}'`;
const skillPath = "skills/tokenjuice/SKILL.md";
const listing = "find fixtures -type f";
// The default one-second wait can return a live session instead of its exit status.
const shell = (id, command) => ({ id, name: "exec", args: { command, yield_time_ms: 10_000 } });
const direct = [shell("direct", listing)];
const installed = [
  { id: "skill", name: "read_file", args: { path: skillPath } },
  shell("compact", "tokenjuice wrap -- " + listing),
  shell("exact", "cat exact.txt"),
  shell("raw", "tokenjuice wrap --raw -- " + listing),
  shell("failure", "tokenjuice wrap --keep-failures -- node fail.cjs"),
];
let cases = direct;
let requests = 0;
let serverError;
const observed = new Map();
const server = createServer(async (request, response) => {
  try {
    assert.equal(request.url, "/v1/chat/completions");
    let body = "";
    for await (const chunk of request) body += chunk;
    const payload = JSON.parse(body);
    requests++;
    assert.ok(requests <= cases.length + 1);
    if (requests === 1) {
      const prompt = JSON.stringify(payload.messages.filter(m => m.role === "system"));
      assert.equal(prompt.includes("**tokenjuice**"), cases === installed, "workspace skill name");
      assert.equal(prompt.includes("tokenjuice/SKILL.md"), cases === installed, "workspace skill path");
    }
    // A later request may contain a rewritten version of the same tool result.
    const previous = cases[requests - 2];
    if (previous) {
      const reply = payload.messages.find(m => m.role === "tool" && m.tool_call_id === previous.id);
      assert.ok(reply, `missing ${previous.id} in the next model request`);
      assert.equal(typeof reply.content, "string");
      observed.set(previous.id, reply.content);
    }
    const next = cases[requests - 1];
    if (next) assert.ok(payload.tools?.some(tool => tool.function?.name === next.name), next.name);
    if (previous?.id === "skill") {
      assert.match(observed.get("skill"), /tokenjuice wrap -- <command>/u);
      assert.match(observed.get("skill"), /tokenjuice wrap --keep-failures/u);
      assert.match(observed.get("skill"), /--raw/u);
    }
    assert.equal(payload.stream, true);
    const delta = next
      ? { role: "assistant", tool_calls: [{
          index: 0, id: next.id, type: "function",
          function: { name: next.name, arguments: JSON.stringify(next.args) },
        }] }
      : { role: "assistant", content: "fixture complete" };
    response.writeHead(200, { "Content-Type": "text/event-stream" });
    for (const [value, reason] of [[delta, null], [{}, next ? "tool_calls" : "stop"]]) {
      response.write("data: " + JSON.stringify({
        id: "fixture", object: "chat.completion.chunk", created: 1, model: "fixture",
        choices: [{ index: 0, delta: value, finish_reason: reason }],
      }) + "\n\n");
    }
    response.end("data: [DONE]\n\n");
  } catch (error) {
    serverError = error;
    response.writeHead(400).end("invalid fixture request");
  }
});
async function session(name, steps) {
  cases = steps;
  observed.clear();
  requests = 0;
  const result = await run(host, [
    "agent", "--classic", "--config", config, "--workspace", project,
    "--session", "cli:" + name, "--message", "Run the fixture tools.", "--no-logs", "--no-markdown",
  ], 120_000);
  if (serverError) throw serverError;
  assert.equal(requests, cases.length + 1);
  assert.match(result.stdout, /fixture complete/u);
  return Object.fromEntries(observed);
}

try {
  await mkdir(home);
  await mkdir(bin);
  await mkdir(env.TMPDIR);
  await mkdir(join(project, "fixtures"), { recursive: true });
  await Promise.all(Array.from({ length: 80 }, (_, i) => writeFile(join(project, "fixtures", `item-${i}.txt`), "data\n")));
  await writeFile(join(project, "exact.txt"), "exact text\nsecond line\n");
  await writeFile(join(project, "fail.cjs"), "process.stderr.write('fixture-stderr\\n'); process.exitCode = 7;\n");
  await writeFile(join(bin, "tokenjuice"), `#!/bin/sh\nexport TOKENJUICE_STATS=0\nexec ${quote(process.execPath)} ${quote(cli)} "$@"\n`, { mode: 0o755 });
  await new Promise(ready => server.listen(0, "127.0.0.1", ready));
  await writeFile(config, JSON.stringify({
    agents: { defaults: {
      workspace: project, provider: "custom", model: "fixture", maxToolIterations: 8, langfuseEnabled: false,
    } },
    tools: { exec: { pathPrepend: [bin, dirname(process.execPath)].join(":") } },
    providers: { custom: { apiBase: `http://127.0.0.1:${server.address().port}/v1`, apiKey: "fixture-no-secret" } },
  }));
  const version = (await run(host, ["--version"])).stdout.trim();
  assert.match(version, /nanobot v0\.5\.1$/u);
  const before = await session("before", direct);
  await run(process.execPath, [cli, "install", "nanobot"]);
  const active = await session("installed", installed);
  await run(process.execPath, [cli, "uninstall", "nanobot"]);
  const after = await session("after", direct);

  // The host appends its own status and variable timing lines to every shell result.
  const body = (text, status = 0) => {
    const match = text.match(/\n\nExit code: (\d+)\nElapsed: [0-9.]+s$/u);
    assert.ok(match, "expected nanobot exec metadata");
    assert.equal(Number(match[1]), status);
    return text.slice(0, match.index);
  };
  const original = body(before.direct);
  assert.equal(original.match(/fixtures\/item-\d+\.txt/gu)?.length, 80);
  assert.match(body(active.compact), /^80 matches\n/u);
  assert.match(body(active.compact), /\[tokenjuice\] Compacted output/u);
  assert.ok(active.compact.length < before.direct.length);
  assert.equal(body(active.exact), "exact text\nsecond line");
  assert.equal(body(active.raw), original);
  assert.equal(body(active.failure, 7), "STDERR:\nfixture-stderr");
  assert.equal(body(after.direct), original);
  console.log(JSON.stringify({
    ok: true, version, listing: [before.direct.length, active.compact.length],
    lifecycle: ["absent", "discovered", "removed"], results: Object.keys(active),
  }));
} finally {
  server.closeAllConnections();
  await new Promise(resolveClose => server.close(resolveClose));
  await rm(root, { recursive: true, force: true });
}
