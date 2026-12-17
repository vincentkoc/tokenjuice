#!/usr/bin/env node

import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner } from "./e2e-process.mjs";

const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const host = process.argv[2] ? resolve(process.argv[2]) : "pi";
const root = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-pi-e2e-")));
const home = join(root, "home");
const project = join(root, "project");
const agentDir = join(home, ".pi", "agent");
const env = {
  PATH: `${dirname(process.execPath)}:/usr/bin:/bin`,
  HOME: home,
  XDG_CONFIG_HOME: join(home, ".config"),
  XDG_DATA_HOME: join(home, ".local", "share"),
  XDG_STATE_HOME: join(home, ".local", "state"),
  XDG_CACHE_HOME: join(home, ".cache"),
  TMPDIR: join(root, "tmp"),
  PI_CODING_AGENT_DIR: agentDir,
  PI_OFFLINE: "1",
  TOKENJUICE_STATS: "0",
  TOKENJUICE_ARTIFACT_DIR: join(root, "artifacts"),
  SHELL: "/bin/bash",
};

const run = createProcessRunner({ cwd: project, env });

const runHost = (args) => host.endsWith(".js") ? run(process.execPath, [host, ...args]) : run(host, args);
const quote = (value) => `'${value.replaceAll("'", "'\\''")}'`;
const cases = [
  { id: "listing", command: "find fixtures -type f" },
  { id: "exact", command: "cat exact.txt" },
  { id: "raw", command: `${quote(process.execPath)} ${quote(cli)} wrap --raw -- find fixtures -type f` },
  { id: "truncated", command: "find large-fixtures -type f" },
  { id: "failure", command: "printf 'failure-output\\n'; exit 7" },
];
const observed = new Map();
let modelRequests = 0;
let serverError;
const server = createServer(async (request, response) => {
  try {
    assert.equal(request.url, "/v1/chat/completions");
    let body = "";
    for await (const chunk of request) body += chunk;
    const payload = JSON.parse(body);
    modelRequests++;
    assert.ok(modelRequests <= cases.length + 1, "host must make progress through the fixture tools");
    const results = payload.messages.filter(message => message.role === "tool");
    const expected = cases.slice(0, modelRequests - 1).map(item => item.id);
    assert.deepEqual(results.map(message => message.tool_call_id), expected, "results in the next model request");
    for (const { tool_call_id: id, content } of results) {
      assert.equal(typeof content, "string");
      if (observed.has(id)) assert.equal(content, observed.get(id), "changed result for " + id);
      observed.set(id, content);
    }
    const next = cases[modelRequests - 1];
    if (next) assert.ok(payload.tools?.some((tool) => tool.function?.name === "bash"), "Pi must expose its real bash tool");
    const delta = next
      ? { role: "assistant", tool_calls: [{
          index: 0, id: next.id, type: "function",
          function: { name: "bash", arguments: JSON.stringify({ command: next.command }) },
        }] }
      : { role: "assistant", content: "fixture complete" };
    response.writeHead(200, { "Content-Type": "text/event-stream" });
    const chunk = (value, finishReason) => `data: ${JSON.stringify({
      id: "fixture", object: "chat.completion.chunk", created: 0, model: "fixture",
      choices: [{ index: 0, delta: value, finish_reason: finishReason }],
    })}\n\n`;
    response.write(chunk(delta, null));
    response.write(chunk({}, next ? "tool_calls" : "stop"));
    response.end("data: [DONE]\n\n");
  } catch (error) {
    serverError = error;
    response.writeHead(500).end("invalid fixture request");
  }
});

async function session(installed) {
  modelRequests = 0;
  observed.clear();
  const result = await runHost([
    "--mode", "json", "--print", "--no-session", "--offline", "--no-mcp", "--no-context-files",
    "--provider", "fixture", "--model", "fixture", "--tools", "bash", "Run the fixture shell tools.",
  ]);
  assert.ifError(serverError);
  assert.equal(modelRequests, cases.length + 1, "host must send each tool result back to the model");
  assert.equal(observed.size, cases.length);
  const events = result.stdout.trim().split("\n").map(line => JSON.parse(line));
  const results = events.filter(event => event.type === "tool_execution_end");
  assert.deepEqual(results.map(event => event.toolCallId), cases.map(item => item.id));
  assert.equal(results.find(event => event.toolCallId === "failure").isError, true);
  assert.ok(observed.get("failure").includes("failure-output"));
  assert.ok(observed.get("failure").includes("Command exited with code 7"));
  const fullPath = results.find(event => event.toolCallId === "truncated").result.details.fullOutputPath;
  assert.ok(fullPath, "the listing must exercise Pi's full-output file");
  const complete = await readFile(fullPath, "utf8");
  assert.equal(complete.trimEnd().split("\n").length, 2100);
  const truncated = observed.get("truncated");
  if (installed) {
    assert.ok(truncated.includes("2100 matches"), "extension must compact the full listing");
    assert.ok(truncated.length < complete.length);
  } else {
    assert.ok(truncated.includes(fullPath), "Pi should report where it saved the full listing");
    assert.ok(truncated.length < complete.length);
    assert.ok(!truncated.includes("2100 matches"));
  }
  const output = new Map(observed);
  output.set("truncated", truncated.replaceAll(fullPath, "<FULL_OUTPUT>"));
  return output;
}

try {
  await mkdir(agentDir, { recursive: true });
  await mkdir(env.TMPDIR, { recursive: true });
  await mkdir(join(project, "fixtures"), { recursive: true });
  await mkdir(join(project, "large-fixtures"), { recursive: true });
  await Promise.all(Array.from({ length: 80 }, (_, index) =>
    writeFile(join(project, "fixtures", `example-${index}.json`), "{}\n")));
  await Promise.all(Array.from({ length: 2100 }, (_, index) =>
    writeFile(join(project, "large-fixtures", `padding-example-${index}.json`), "{}\n")));
  const exact = "  exact content\r\ntrailing blanks\n\n";
  await writeFile(join(project, "exact.txt"), exact);
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  await writeFile(join(agentDir, "models.json"), JSON.stringify({
    providers: { fixture: {
      baseUrl: `http://127.0.0.1:${server.address().port}/v1`,
      api: "openai-completions",
      apiKey: "fixture-no-secret",
      models: [{ id: "fixture", contextWindow: 128000, maxTokens: 4096 }],
    } },
  }));
  const version = (await runHost(["--version"])).stdout.trim();
  assert.equal(version, "1.10.0");
  const baseline = await session(false);
  await run(process.execPath, [cli, "install", "pi"]);
  const doctor = JSON.parse((await run(process.execPath, [cli, "doctor", "pi", "--format", "json"])).stdout);
  assert.equal(doctor.status, "ok");
  const installed = await session(true);
  const raw = baseline.get("listing");
  assert.deepEqual(new Set(raw.trimEnd().split("\n")), new Set(Array.from({ length: 80 }, (_, i) => `fixtures/example-${i}.json`)));
  const listing = installed.get("listing");
  assert.ok(listing.includes("80 matches") && listing.includes("tokenjuice"));
  assert.ok(listing.length < raw.length);
  assert.equal(installed.get("raw"), raw);
  assert.equal(installed.get("exact"), exact);
  for (const id of ["exact", "raw", "failure"]) assert.equal(installed.get(id), baseline.get(id), id);
  const removed = JSON.parse((await run(process.execPath, [cli, "uninstall", "pi", "--format", "json"])).stdout);
  assert.equal(removed.removed, true);
  assert.deepEqual(await session(false), baseline, "uninstall must restore Pi's original tool results");
  process.stdout.write(`${JSON.stringify({ ok: true, host: "pi", version, sessions: 3, modelRequestsPerSession: modelRequests })}\n`);
} finally {
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
  await rm(root, { recursive: true, force: true });
}
