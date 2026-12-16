#!/usr/bin/env node

import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, realpath, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner, removeReadOnlyFixture } from "./e2e-process.mjs";

assert.ok(process.argv[2], "pass the vibe executable from mistral-vibe 3.2.4");
const vibe = resolve(process.argv[2]);
const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const home = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-vibe-e2e-")));
const cwd = join(home, "project");
const config = join(home, ".vibe");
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
  VIBE_HOME: config,
  VIBE_TOKEN_STORE: "memory",
  MISTRAL_API_KEY: "local-fixture",
  PYTHON_KEYRING_BACKEND: "keyring.backends.null.Keyring",
  MISTRAL_VIBE_PROJECT_DIR: cwd,
  TOKENJUICE_STATS: "0",
  TOKENJUICE_ARTIFACT_DIR: join(home, "artifacts"),
};
const run = createProcessRunner({ cwd, env });
const quote = value => "'" + value.replaceAll("'", "'\\''") + "'";
// Vibe's shell can put system paths ahead of the parent process's PATH.
const tj = 'PATH="$HOME/bin:$PATH" tokenjuice';
const listing = "find fixtures -type f";
const commands = [
  tj + " --version",
  listing,
  tj + " wrap -- " + listing,
  "cat exact.txt",
  tj + " wrap --raw -- " + listing,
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
    const { messages, stream, model } = JSON.parse(body);
    assert.equal(model, "fixture");
    assert.equal(stream, true);
    assert.ok(step <= commands.length);
    if (step === 0) {
      const prompt = JSON.stringify(messages);
      assert.equal(prompt.includes("project-reminder"), phase !== "untrusted");
      assert.equal(prompt.includes("tokenjuice:mistral-vibe begin"), phase === "installed");
      assert.equal(prompt.includes("tokenjuice wrap --raw"), phase === "installed");
    } else {
      const reply = messages.at(-1);
      assert.equal(reply.role, "tool");
      assert.equal(reply.tool_call_id, "call_" + step);
      const result = JSON.parse(reply.content);
      assert.equal(result.command, commands[step - 1]);
      assert.equal(result.was_truncated, false);
      assert.equal(result.timed_out, false);
      results.push(result);
    }
    const command = phase === "installed" ? commands[step] : undefined;
    step++;
    const chunk = { id: "chatcmpl-" + step, model, created: 1, object: "chat.completion.chunk" };
    const send = fields => response.write("data: " + JSON.stringify({ ...chunk, ...fields }) + "\n\n");
    const tool = {
      type: "function", id: "call_" + step, index: 0,
      function: { name: "bash", arguments: JSON.stringify({ command }) },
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
  const flags = ["--prompt", "Read the synthetic fixtures.", "--max-turns", String(commands.length + 2)];
  if (phase !== "untrusted") flags.push("--trust");
  if (phase === "installed") flags.push("--auto-approve");
  const { stderr } = await run(vibe, flags).catch(error => { throw serverError ?? error; });
  assert.doesNotMatch(stderr, /Reading API keys from the macOS Keychain/u);
  assert.equal(step, phase === "installed" ? commands.length + 1 : 1);
}

try {
  for (const dir of [cwd, config, bin, env.TMPDIR, join(cwd, "fixtures")]) await mkdir(dir);
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  await writeFile(join(config, "config.toml"), `active_model = "fixture"
enable_telemetry = false
enable_update_checks = false
[[providers]]
name = "local"
api_base = "http://127.0.0.1:${server.address().port}/v1"
api_key_env_var = "MISTRAL_API_KEY"
api_style = "openai"
backend = "generic"
[[models]]
name = "fixture"
provider = "local"
alias = "fixture"
`);
  assert.match((await run(vibe, ["--version"])).stdout, /vibe 3\.2\.4\b/u);
  const hostFile = join(cwd, "AGENTS.md");
  await writeFile(hostFile, "project-reminder\n");
  const launcher = `#!/bin/sh\nexec ${quote(process.execPath)} ${quote(cli)} "$@"\n`;
  await writeFile(join(bin, "tokenjuice"), launcher, { mode: 0o755 });
  for (let i = 0; i < 80; i++) await writeFile(join(cwd, "fixtures", `entry-${i}.txt`), "");
  const exact = "  exact\t\r\n\r\n";
  await writeFile(join(cwd, "exact.txt"), exact);
  await writeFile(join(cwd, "fail.cjs"),
    'process.stdout.write("failed\\n".repeat(80));process.stderr.write("stderr\\n");process.exitCode=7;\n');
  await run(process.execPath, [cli, "install", "mistral-vibe"]);
  await session("untrusted");
  await session("installed");
  const [version, direct, compact, read, raw, failure] = results;
  for (const result of [version, direct, compact, read, raw]) {
    assert.equal(result.returncode, 0);
    assert.equal(result.stderr, "");
  }
  assert.equal(version.stdout, (await run(process.execPath, [cli, "--version"])).stdout);
  assert.equal(direct.stdout.trimEnd().split("\n").length, 80);
  assert.ok(compact.stdout.length < direct.stdout.length);
  assert.match(compact.stdout, /\[tokenjuice\] Compacted output/u);
  assert.equal(read.stdout, exact);
  assert.equal(raw.stdout, direct.stdout);
  assert.equal(failure.stdout, "failed\n".repeat(80));
  assert.equal(failure.stderr, "stderr\n");
  assert.equal(failure.returncode, 7);
  await run(process.execPath, [cli, "uninstall", "mistral-vibe"]);
  assert.equal(await readFile(hostFile, "utf8"), "project-reminder\n");
  await session("removed");
  console.log(JSON.stringify({ ok: true, listing: [direct.stdout.length, compact.stdout.length], failure: 7 }));
} finally {
  server.closeAllConnections();
  server.close();
  await removeReadOnlyFixture(home);
}
