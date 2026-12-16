#!/usr/bin/env node

import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, realpath, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner, removeReadOnlyFixture } from "./e2e-process.mjs";

assert.ok(process.argv[2], "pass the cn executable from @continuedev/cli 1.5.47");
const cn = resolve(process.argv[2]);
const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const home = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-continue-e2e-")));
const cwd = join(home, "project");
const config = join(home, "config.yaml");
const bin = join(home, "bin");
const env = {
  HOME: home,
  PATH: [bin, dirname(process.execPath), "/usr/bin", "/bin"].join(":"),
  SHELL: "/bin/bash",
  TMPDIR: join(home, "tmp"),
  TERM: "dumb",
  NO_COLOR: "1",
  LANG: "en_US.UTF-8",
  DO_NOT_TRACK: "1",
  CONTINUE_GLOBAL_DIR: join(home, ".continue"),
  CONTINUE_CLI_ENABLE_TELEMETRY: "false",
  CONTINUE_METRICS_ENABLED: "false",
  GIT_CONFIG_NOSYSTEM: "1",
  TOKENJUICE_STATS: "0",
  TOKENJUICE_ARTIFACT_DIR: join(home, "artifacts"),
};
const run = createProcessRunner({ cwd, env });
const quote = value => "'" + value.replaceAll("'", "'\\''") + "'";
const tj = 'PATH="$HOME/bin:$PATH" tokenjuice';
const listing = "find fixtures -type f";
const commands = [
  tj + " --version",
  listing,
  tj + " wrap -- " + listing,
  "cat exact.txt",
  tj + " wrap --raw -- " + listing,
  quote(process.execPath) + " fail.cjs",
  tj + " wrap --keep-failures -- " + quote(process.execPath) + " fail.cjs",
];
let phase;
let step;
let serverError;
const results = [];
const server = createServer(async (request, response) => {
  try {
    assert.equal(request.url, "/v1/chat/completions");
    let body = "";
    for await (const chunk of request) body += chunk;
    const { messages, stream, model, tools } = JSON.parse(body);
    assert.equal(model, "gpt-4o");
    assert.equal(stream, true);
    assert.ok(step <= commands.length);
    if (step === 0) {
      const prompt = JSON.stringify(messages);
      assert.ok(prompt.includes("project-reminder"));
      assert.ok(tools.some(tool => tool.function?.name === "Bash"));
      assert.equal(prompt.includes("tokenjuice wrap -- <command>"), phase === "installed");
      assert.equal(prompt.includes("tokenjuice wrap --raw"), phase === "installed");
    } else {
      const reply = messages.at(-1);
      assert.equal(reply.role, "tool");
      assert.equal(reply.tool_call_id, "call_" + step);
      assert.equal(typeof reply.content, "string");
      results.push(reply.content);
    }
    const command = phase === "installed" ? commands[step] : undefined;
    step++;
    const chunk = { id: "chatcmpl-" + step, model, created: 1, object: "chat.completion.chunk" };
    const send = fields => response.write("data: " + JSON.stringify({ ...chunk, ...fields }) + "\n\n");
    const tool = {
      type: "function", id: "call_" + step, index: 0,
      function: { name: "Bash", arguments: JSON.stringify({ command }) },
    };
    const delta = { role: "assistant", ...(command ? { tool_calls: [tool] } : { content: "done" }) };
    response.writeHead(200, { "Content-Type": "text/event-stream" });
    send({ choices: [{ index: 0, delta, finish_reason: null }] });
    send({ choices: [{ index: 0, delta: {}, finish_reason: command ? "tool_calls" : "stop" }] });
    send({ choices: [], usage: { prompt_tokens: 34, completion_tokens: 1, total_tokens: 35 } });
    response.end("data: [DONE]\n\n");
  } catch (error) {
    serverError ??= error;
    response.writeHead(400).end();
  }
});

async function session(name) {
  phase = name;
  step = 0;
  const args = ["--config", config, "--auto", "-p", "Read the synthetic fixtures."];
  const { stdout } = await run(cn, args).catch(error => { throw serverError ?? error; });
  assert.ifError(serverError);
  assert.equal(stdout.trim(), "done");
  assert.equal(step, phase === "installed" ? commands.length + 1 : 1);
}

try {
  for (const dir of [cwd, bin, env.TMPDIR, join(cwd, "fixtures")]) await mkdir(dir);
  await run("git", ["init", "--quiet", "--template="]);
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  await writeFile(config, `name: Fixture
version: 1.0.0
schema: v1
models:
  - name: Fixture
    provider: openai
    model: gpt-4o
    apiBase: "http://127.0.0.1:${server.address().port}/v1"
    apiKey: fixture-only
    roles: [chat]
`);
  assert.equal((await run(cn, ["--version"])).stdout.trim(), "1.5.47");
  const rules = join(cwd, ".continue", "rules");
  await mkdir(rules, { recursive: true });
  const neighbor = join(rules, "fixture.md");
  const reminder = "---\nname: Fixture\n---\nproject-reminder\n";
  await writeFile(neighbor, reminder);
  const launcher = `#!/bin/sh\nexec ${quote(process.execPath)} ${quote(cli)} "$@"\n`;
  await writeFile(join(bin, "tokenjuice"), launcher, { mode: 0o755 });
  for (let i = 0; i < 80; i++) await writeFile(join(cwd, "fixtures", `entry-${i}.txt`), "");
  const exact = "  exact\t\r\n\r\n";
  await writeFile(join(cwd, "exact.txt"), exact);
  await writeFile(join(cwd, "fail.cjs"),
    'process.stdout.write("failed\\n".repeat(80));process.stderr.write("stderr\\n");process.exitCode=7;\n');
  await run(process.execPath, [cli, "install", "continue"]);
  await run(process.execPath, [cli, "doctor", "continue"]);
  await session("installed");
  const [version, direct, compact, read, raw, failure, wrappedFailure] = results;
  assert.equal(version, (await run(process.execPath, [cli, "--version"])).stdout);
  const entries = direct.trimEnd().split("\n");
  assert.equal(entries.length, 80);
  assert.deepEqual(new Set(entries), new Set(Array.from({ length: 80 }, (_, i) => `fixtures/entry-${i}.txt`)));
  assert.ok(compact.length < direct.length);
  assert.match(compact, /^80 matches\n/u);
  assert.match(compact, /\[tokenjuice\] Compacted output/u);
  assert.equal(read, exact);
  assert.equal(raw, direct);
  // Continue represents a failed Bash call with its status and stderr only.
  assert.equal(failure, "Error executing tool Bash: Error (exit code 7): stderr\n");
  assert.equal(wrappedFailure, failure);
  await run(process.execPath, [cli, "uninstall", "continue"]);
  assert.equal(await readFile(neighbor, "utf8"), reminder);
  await session("removed");
  console.log(JSON.stringify({ ok: true, listing: [direct.length, compact.length], failure: 7 }));
} finally {
  server.closeAllConnections();
  server.close();
  await removeReadOnlyFixture(home);
}
