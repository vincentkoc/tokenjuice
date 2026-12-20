#!/usr/bin/env node

import assert from "node:assert/strict";
import { mkdtemp, mkdir, realpath, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner } from "./e2e-process.mjs";

const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const host = process.argv[2] ? resolve(process.argv[2]) : "kilo";
const root = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-kilo-e2e-")));
const home = join(root, "home");
const project = join(root, "project");
const configDir = join(home, ".config", "kilo");
// The macOS Git launcher can inject a random xcrun cache path into stderr.
// Prefer the command line tools so baseline comparisons include real Git output.
const gitPath = process.platform === "darwin" ? "/Library/Developer/CommandLineTools/usr/bin:" : "";
const env = {
  PATH: `${gitPath}${dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`,
  HOME: home,
  PWD: project,
  XDG_CONFIG_HOME: join(home, ".config"),
  XDG_DATA_HOME: join(home, ".local", "share"),
  XDG_STATE_HOME: join(home, ".local", "state"),
  XDG_CACHE_HOME: join(home, ".cache"),
  KILO_DISABLE_AUTOUPDATE: "1",
  KILO_DISABLE_MODELS_FETCH: "1",
  KILO_DISABLE_TELEMETRY: "1",
  KILO_PROJECT_DIR: project,
  TMPDIR: join(root, "tmp"),
  GIT_CONFIG_NOSYSTEM: "1",
  TOKENJUICE_STATS: "0",
  TOKENJUICE_ARTIFACT_DIR: join(root, "artifacts"),
  SHELL: "/bin/bash",
  NO_PROXY: "127.0.0.1,localhost",
  no_proxy: "127.0.0.1,localhost",
};

const run = createProcessRunner({ cwd: project, env });

const quote = (value) => `'${value.replaceAll("'", "'\\''")}'`;
const wrap = `${quote(process.execPath)} ${quote(cli)} wrap`;
const listing = "find fixtures -type f";
const failed = `${quote(process.execPath)} -e ${quote("for (let i = 0; i < 80; i++) console.log('failure-' + i); console.error('fixture-stderr'); process.exit(7);")}`;
const cases = [
  { id: "listing", command: listing },
  { id: "wrapped", command: `${wrap} -- ${listing}` },
  { id: "raw", command: `${wrap} --raw -- ${listing}` },
  { id: "exact", command: `${wrap} -- cat exact.txt` },
  { id: "failure", command: failed },
  { id: "kept", command: `${wrap} --keep-failures -- ${failed}` },
];

function textContent(content) {
  if (typeof content === "string") return content;
  assert.ok(Array.isArray(content));
  assert.ok(content.every(item => item.type === "text"));
  return content.map(item => item.text).join("\n");
}

const observed = new Map();
let modelRequests = 0;
let serverError;
let installed = false;
const server = createServer(async (request, response) => {
  try {
    assert.equal(request.url, "/v1/chat/completions");
    let body = "";
    for await (const chunk of request) body += chunk;
    const payload = JSON.parse(body);
    const shellTool = payload.tools?.find(tool => tool.function?.name === "bash");
    if (shellTool) {
      modelRequests++;
      const system = payload.messages.filter(m => m.role === "system").map(m => textContent(m.content)).join("\n");
      for (const flags of ["", "--keep-failures ", "--raw "]) {
        const guidance = `tokenjuice wrap ${flags}-- <command>`;
        assert.equal(system.includes(guidance), installed, "workspace guidance for " + guidance);
      }
      assert.ok(modelRequests <= cases.length + 1, "host must make progress through the fixture tools");
      const calls = new Map();
      for (const message of payload.messages ?? []) {
        for (const call of message.tool_calls ?? []) {
          if (call.function?.name !== "bash") continue;
          const input = JSON.parse(call.function.arguments);
          const item = cases.find(item => item.command === input.command);
          if (item) calls.set(call.id, item.id);
        }
      }
      const results = new Map();
      for (const message of payload.messages ?? []) {
        if (message.role !== "tool" || !calls.has(message.tool_call_id)) continue;
        const id = calls.get(message.tool_call_id);
        assert.ok(!results.has(id), "duplicate result for " + id);
        const text = textContent(message.content);
        if (observed.has(id)) assert.equal(text, observed.get(id), "changed earlier result for " + id);
        results.set(id, text);
      }
      const expected = cases.slice(0, modelRequests - 1).map(item => item.id);
      assert.deepEqual([...calls.values()], expected, "shell calls in this model request");
      assert.deepEqual([...results.keys()], expected, "shell results in this model request");
      for (const [id, text] of results) observed.set(id, text);
    }
    const next = shellTool ? cases.find(item => !observed.has(item.id)) : undefined;
    const delta = next
      ? { role: "assistant", tool_calls: [{
          index: 0, id: next.id, type: "function",
          function: { name: "bash", arguments: JSON.stringify({ command: next.command, description: "Run the " + next.id + " fixture" }) },
        }] }
      : { role: "assistant", content: "fixture complete" };
    response.writeHead(200, { "Content-Type": "text/event-stream" });
    const chunk = (value, finishReason) => `data: ${JSON.stringify({
      id: "fixture", object: "chat.completion.chunk", created: 0, model: "fixture",
      choices: [{ index: 0, delta: value, finish_reason: finishReason }],
      usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
    })}\n\n`;
    response.write(chunk(delta, null));
    response.write(chunk({}, next ? "tool_calls" : "stop"));
    response.end("data: [DONE]\n\n");
  } catch (error) {
    serverError = error;
    response.writeHead(500).end("invalid fixture request");
  }
});

async function session(hasRule) {
  observed.clear();
  modelRequests = 0;
  installed = hasRule;
  const result = await run(host, ["run", "--pure", "--format", "json", "--model", "fixture/fixture", "Run the disposable fixture shell tools."]);
  assert.ifError(serverError);
  assert.equal(modelRequests, cases.length + 1, result.stderr);
  assert.equal(observed.size, cases.length);
  const events = result.stdout.trim().split("\n").map(JSON.parse);
  assert.ok(events.some(event => event.type === "text" && event.part?.text === "fixture complete"));
  assert.ok(!events.some(event => event.type === "error"));
  const tools = events.filter(event => event.type === "tool_use");
  assert.equal(tools.length, cases.length);
  for (const [index, item] of cases.entries()) {
    const { tool, state } = tools[index].part;
    assert.equal(tool, "bash");
    assert.equal(state.status, "completed");
    assert.equal(state.input.command, item.command);
    assert.equal(state.metadata.exit, ["failure", "kept"].includes(item.id) ? 7 : 0);
    assert.equal(state.output, observed.get(item.id), item.id);
  }
  // Independent streams can be drained in either order. Require exactly
  // one stderr marker and compare all remaining stdout bytes in sequence.
  const results = new Map(observed);
  const stdout = Array.from({ length: 80 }, (_, i) => "failure-" + i).join("\n") + "\n";
  for (const id of ["failure", "kept"]) {
    const text = results.get(id);
    assert.ok(text.includes("fixture-stderr\n"), id);
    assert.equal(text.replace("fixture-stderr\n", ""), stdout, id);
    results.delete(id);
  }
  return results;
}

try {
  await mkdir(configDir, { recursive: true });
  await mkdir(env.TMPDIR, { recursive: true });
  await mkdir(join(project, "fixtures"), { recursive: true });
  await Promise.all(Array.from({ length: 80 }, (_, i) => writeFile(join(project, "fixtures", `example-${i}.txt`), "fixture\n")));
  const exact = "  exact content\r\ntrailing blanks\n\n";
  await writeFile(join(project, "exact.txt"), exact);
  await run("git", ["init", "--quiet", "--initial-branch=main", "--template="]);
  await new Promise(ready => server.listen(0, "127.0.0.1", ready));
  await writeFile(join(project, "kilo.jsonc"), JSON.stringify({
    autoupdate: false,
    share: "disabled",
    snapshot: false,
    model: "fixture/fixture",
    small_model: "fixture/fixture",
    enabled_providers: ["fixture"],
    permission: { bash: "allow" },
    provider: { fixture: {
      name: "Fixture",
      npm: "@ai-sdk/openai-compatible",
      options: { baseURL: `http://127.0.0.1:${server.address().port}/v1`, apiKey: "fixture-no-secret" },
      models: { fixture: { name: "Fixture" } },
    } },
  }, null, 2));
  const version = (await run(host, ["--version"])).stdout.trim();
  assert.equal(version, "7.10.0");
  const baseline = await session(false);
  await run(process.execPath, [cli, "install", "kilo"]);
  const doctor = JSON.parse((await run(process.execPath, [cli, "doctor", "kilo", "--format", "json"])).stdout);
  assert.equal(doctor.status, "ok");
  const configured = await session(true);
  const inventory = configured.get("listing");
  assert.deepEqual(new Set(inventory.trimEnd().split("\n")),
    new Set(Array.from({ length: 80 }, (_, i) => `fixtures/example-${i}.txt`)));
  assert.match(configured.get("wrapped"), /80 matches/u);
  assert.ok(configured.get("wrapped").length < inventory.length);
  assert.equal(configured.get("raw"), inventory);
  assert.equal(configured.get("exact"), exact);
  assert.deepEqual(configured, baseline, "the rule must not intercept commands");
  await run(process.execPath, [cli, "uninstall", "kilo"]);
  assert.deepEqual(await session(false), baseline, "uninstall must restore the baseline");
  process.stdout.write(`${JSON.stringify({ ok: true, host: "kilo", version, sessions: 3, modelRequestsPerSession: modelRequests })}\n`);
} finally {
  server.closeAllConnections();
  await new Promise(done => server.close(done));
  await rm(root, { recursive: true, force: true });
}
