#!/usr/bin/env node

import assert from "node:assert/strict";
import { mkdtemp, mkdir, realpath, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner } from "./e2e-process.mjs";

const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const host = process.argv[2] ? resolve(process.argv[2]) : "qwen";
const root = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-qwen-e2e-")));
const home = join(root, "home");
const project = join(root, "project");
const configDir = join(home, ".qwen");
const env = {
  PATH: `${dirname(process.execPath)}:/usr/bin:/bin:/usr/sbin:/sbin`,
  HOME: home,
  XDG_CONFIG_HOME: join(home, ".config"),
  XDG_DATA_HOME: join(home, ".local", "share"),
  XDG_STATE_HOME: join(home, ".local", "state"),
  XDG_CACHE_HOME: join(home, ".cache"),
  TMPDIR: join(root, "tmp"),
  QWEN_HOME: configDir,
  QWEN_PROJECT_DIR: project,
  QWEN_USAGE_STATISTICS_ENABLED: "0",
  DO_NOT_TRACK: "1",
  TOKENJUICE_STATS: "0",
  TOKENJUICE_ARTIFACT_DIR: join(root, "artifacts"),
  // Qwen Code uses Bash regardless of the user's login shell.
  SHELL: process.execPath,
};

const run = createProcessRunner({ cwd: project, env });

const quote = (value) => `'${value.replaceAll("'", "'\\''")}'`;
const failureOutput = Array.from({ length: 80 }, (_, index) => `failure-${index}`).join("\n") + "\n";
const failureStderr = "failure-stderr\n";
const cases = [
  { id: "listing", command: "find fixtures -type f" },
  { id: "exact", command: "cat exact.txt" },
  { id: "dialect", command: `values=(alpha beta); [[ \${values[1]} == beta ]] && ${quote(process.execPath)} -e 'console.log(process.argv[1])' "\${values[1]}"` },
  { id: "raw", command: `${quote(process.execPath)} ${quote(cli)} wrap --raw -- find fixtures -type f` },
  { id: "failure", command: `${quote(process.execPath)} -e ${quote(`process.stdout.write(${JSON.stringify(failureOutput)}); process.stderr.write(${JSON.stringify(failureStderr)}); process.exit(7);`)}` },
];
function textContent(content) {
  if (typeof content === "string") return content;
  assert.ok(Array.isArray(content));
  assert.equal(content.length, 1);
  assert.equal(content[0].type, "text");
  return content[0].text;
}

function commandOutput(content) {
  const match = /\nOutput \(stdout and stderr combined\): ([\s\S]*?)\nExecution Error: /u.exec(content);
  assert.ok(match, "native shell result must contain the output envelope");
  return match[1];
}

function stableRawResult(content) {
  // PTY sessions allocate a fresh process group; preserve every other byte.
  return content.replace(/(\nExecution Error: \(none\)\nExit Code: 0\nSignal: \(none\)\nProcess Group PGID: )\d+(?=\n|$)/u, "$1<runtime-pgid>");
}

const observed = new Map();
let modelRequests = 0;
let serverError;
const server = createServer(async (request, response) => {
  try {
    // 0.30 also probes a local endpoint for provider metadata.
    if (request.method === "GET" && request.url === "/props") {
      response.writeHead(404).end();
      return;
    }
    if (request.method === "GET" && request.url === "/v1/models") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ object: "list", data: [{ id: "fixture", object: "model", owned_by: "fixture" }] }));
      return;
    }
    assert.equal(request.method, "POST");
    assert.equal(request.url, "/v1/chat/completions");
    let body = "";
    for await (const chunk of request) body += chunk;
    const payload = JSON.parse(body);
    const shellTool = payload.tools?.find((tool) => ["Bash", "run_shell_command"].includes(tool.function?.name));
    const hasExecute = Boolean(shellTool);
    if (hasExecute) {
      modelRequests++;
      assert.ok(modelRequests <= cases.length + 1, "host must make progress through the fixture tools");
      // Follow the host's returned tool-call IDs rather than assuming fixture IDs survive.
      const calls = new Map();
      for (const message of payload.messages ?? []) {
        for (const call of message.tool_calls ?? []) {
          if (!["Bash", "run_shell_command"].includes(call.function?.name)) continue;
          const input = JSON.parse(call.function.arguments);
          const item = cases.find((item) => item.command === input.command);
          if (item) calls.set(call.id, item.id);
        }
      }
      const results = payload.messages.filter(message => message.role === "tool" && calls.has(message.tool_call_id));
      const expected = cases.slice(0, modelRequests - 1).map(item => item.id);
      assert.deepEqual(results.map(message => calls.get(message.tool_call_id)), expected, "shell results in this request");
      for (const message of results) {
        const id = calls.get(message.tool_call_id);
        const text = textContent(message.content);
        if (observed.has(id)) assert.equal(text, observed.get(id), "changed result for " + id);
        observed.set(id, text);
      }
    }
    const next = hasExecute ? cases.find((item) => !observed.has(item.id)) : undefined;
    const delta = next
      ? { role: "assistant", tool_calls: [{
          index: 0, id: next.id, type: "function",
          function: { name: shellTool.function.name, arguments: JSON.stringify({ command: next.command, description: "Run the disposable fixture command" }) },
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

async function session() {
  observed.clear();
  modelRequests = 0;
  const result = await run(host, [
    "--output-format", "stream-json", "--auth-type", "openai",
    "--model", "fixture", "--approval-mode", "default", "--allowed-tools", "run_shell_command",
    "--max-session-turns", "8", "--max-wall-time", "60s",
    "--prompt", "Run the fixture shell tools.",
  ]);

  assert.ifError(serverError);
  assert.equal(modelRequests, cases.length + 1, "host must deliver every tool result in a follow-up model request");
  assert.equal(observed.size, cases.length);
  const events = result.stdout.trim().split("\n").map((line) => JSON.parse(line));
  const completed = events.find((event) => event.type === "result");
  assert.equal(completed?.is_error, false);
  assert.equal(completed?.result, "fixture complete");
  const results = events.flatMap((event) => event.type === "user" ? event.message?.content ?? [] : [])
    .filter((part) => part.type === "tool_result");
  assert.equal(results.length, cases.length);
  assert.deepEqual(completed.permission_denials, []);
  for (const item of cases) {
    const failed = item.id === "failure";
    const nativeResult = results.find((part) => part.tool_use_id === item.id);
    assert.equal(nativeResult?.is_error, failed, `${item.id}: native failure flag must survive`);
    assert.ok(observed.get(item.id).includes(`\nExit Code: ${failed ? 7 : 0}\n`),
      `${item.id}: model must receive native exit status`);
  }
  return new Map(observed);
}

try {
  await mkdir(configDir, { recursive: true });
  await mkdir(env.TMPDIR, { recursive: true });
  await mkdir(join(project, "fixtures"), { recursive: true });
  await Promise.all(Array.from({ length: 80 }, (_, index) =>
    writeFile(join(project, "fixtures", `example-${index}.json`), "{}\n")));
  const exact = "  exact content\r\ntrailing blanks\n\n";
  await writeFile(join(project, "exact.txt"), exact);
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  await writeFile(join(configDir, "settings.json"), JSON.stringify({
    security: { folderTrust: { enabled: true }, auth: { selectedType: "openai", apiKey: "fixture-no-secret", baseUrl: `http://127.0.0.1:${server.address().port}/v1` } },
    model: { name: "fixture" },
    general: { disableAutoUpdate: true, disableUpdateNag: true },
    privacy: { usageStatisticsEnabled: false },
    telemetry: { enabled: false },
    // The pinned host's buffered pipe mode can settle on exit before stdout drains.
    tools: { visible: ["run_shell_command"], shell: { enableInteractiveShell: true } },
  }));
  await writeFile(join(configDir, "trustedFolders.json"), JSON.stringify({ [project]: "TRUST_FOLDER" }));
  const version = (await run(host, ["--version"])).stdout.trim();
  assert.equal(version, "0.30.8");
  const baseline = await session();
  const expectedEntries = new Set(Array.from({ length: 80 }, (_, index) => `fixtures/example-${index}.json`));
  for (const id of ["listing", "raw"]) {
    const nativeResult = baseline.get(id);
    const entries = commandOutput(nativeResult).split("\n");
    assert.equal(entries.length, 80, `${id}: native fixture must return exactly 80 entries; received ${JSON.stringify(commandOutput(nativeResult)).slice(0, 2000)}`);
    assert.deepEqual(new Set(entries), expectedEntries, `${id}: native fixture must retain every file`);
  }
  assert.equal(commandOutput(baseline.get("exact")), exact.replaceAll("\r\n", "\n").trimEnd(), "native exact read must contain the fixture");
  assert.equal(commandOutput(baseline.get("dialect")), "beta", `native Bash syntax must execute independently of SHELL: ${baseline.get("dialect")}`);
  await run(process.execPath, [cli, "install", "qwen-code", "--local"]);
  const doctor = JSON.parse((await run(process.execPath, [cli, "doctor", "qwen-code", "--format", "json"])).stdout);
  assert.equal(doctor.status, "ok");
  const installed = await session();
  const listing = installed.get("listing");
  assert.ok(commandOutput(listing).includes("80 matches"), "installed hook must compact the real shell listing before model delivery");
  assert.ok(commandOutput(listing).length < commandOutput(baseline.get("listing")).length);
  assert.equal(commandOutput(installed.get("exact")), commandOutput(baseline.get("exact")), "hook must preserve the native exact read");
  assert.equal(commandOutput(installed.get("dialect")), commandOutput(baseline.get("dialect")), "hook must retain native Bash syntax");
  assert.equal(stableRawResult(installed.get("raw")), stableRawResult(baseline.get("raw")), "raw bypass must preserve the native result apart from its process group ID");
  assert.ok(installed.get("failure").includes(failureOutput.trimEnd()), "model must receive all 80 failure lines");
  // Qwen displays the command actually executed, including the automatic wrapper.
  const stableFailure = (content) => content.replace(/^Executed Command: [^\n]*\n/u, "")
    .replace(/(\nProcess Group PGID: )\d+$/u, "$1<runtime-pgid>");
  assert.equal(stableFailure(installed.get("failure")), stableFailure(baseline.get("failure")), "failure must preserve native output/status apart from command label and process ID");
  assert.ok(installed.get("failure").includes("failure-stderr"), "model must receive failure stderr");
  assert.ok(installed.get("failure").includes("\nExit Code: 7\n"), "model must receive failure status");
  const removed = JSON.parse((await run(process.execPath, [cli, "uninstall", "qwen-code", "--format", "json"])).stdout);
  assert.equal(removed.removed, 1);
  const uninstalled = await session();
  for (const { id } of cases) {
    const stable = id === "failure"
      ? content => content.replace(/(\nProcess Group PGID: )\d+$/u, "$1<runtime-pgid>")
      : stableRawResult;
    assert.equal(stable(uninstalled.get(id)), stable(baseline.get(id)), id + " after uninstall");
  }
  process.stdout.write(`${JSON.stringify({ ok: true, host: "qwen-code", version, sessions: 3, modelRequestsPerSession: modelRequests, results: [...installed.keys()] }, null, 2)}\n`);
} finally {
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
  await rm(root, { recursive: true, force: true });
}
