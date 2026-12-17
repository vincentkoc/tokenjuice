#!/usr/bin/env node

import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner } from "./e2e-process.mjs";

assert.ok(process.argv[2], "pass the mini executable from mini-swe-agent 2.4.6");
const mini = resolve(process.argv[2]);
const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const root = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-mini-e2e-")));
const cwd = join(root, "project");
const home = join(root, "home");
const env = {
  HOME: home,
  PATH: [dirname(process.execPath), "/usr/bin", "/bin"].join(":"),
  SHELL: "/bin/bash",
  TMPDIR: join(root, "tmp"),
  TERM: "dumb",
  LANG: "en_US.UTF-8",
  NO_COLOR: "1",
  MSWEA_CONFIGURED: "true",
  MINI_SWE_AGENT_PROJECT_DIR: cwd,
  LITELLM_LOCAL_MODEL_COST_MAP: "True",
  DO_NOT_TRACK: "1",
  TOKENJUICE_STATS: "0",
  TOKENJUICE_ARTIFACT_DIR: join(root, "artifacts"),
};
const run = createProcessRunner({ cwd, env });
const fragment = ".mini-swe-agent/tokenjuice.yaml";
const quote = value => "'" + value.replaceAll("'", "'\\''") + "'";
const commands = [
  "cat exact.txt",
  `node ${quote(cli)} wrap --raw -- cat exact.txt`,
  "cat boundary.txt",
  "cat long.txt",
  "cat long.txt; exit 7",
  `printf '"before timeout"\\n'; exec sleep 30`,
  "echo COMPLETE_TASK_AND_SUBMIT_FINAL_OUTPUT",
];
let requests = 0;
let serverError;
const results = [];
const server = createServer(async (req, res) => {
  try {
    assert.equal(req.url, "/v1/chat/completions");
    let body = "";
    for await (const chunk of req) body += chunk;
    const { messages, tools } = JSON.parse(body);
    assert.ok(tools.some(tool => tool.function.name === "bash"));
    assert.ok(requests < commands.length);
    if (requests) {
      const reply = messages.at(-1);
      assert.equal(reply.role, "tool");
      assert.equal(reply.tool_call_id, "call_" + requests);
      results.push(reply.content);
    }
    const command = commands[requests++];
    const tool = { name: "bash", arguments: JSON.stringify({ command }) };
    const message = {
      role: "assistant",
      content: "",
      tool_calls: [{ id: "call_" + requests, type: "function", function: tool }],
    };
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      id: "chatcmpl-" + requests, object: "chat.completion", created: 1, model: "gpt-4o-mini",
      choices: [{ index: 0, finish_reason: "tool_calls", message }],
      usage: { prompt_tokens: 20, completion_tokens: 10, total_tokens: 30 },
    }));
  } catch (error) {
    serverError ??= error;
    res.writeHead(400).end();
  }
});

try {
  for (const path of [cwd, home, env.TMPDIR]) await mkdir(path);
  const exact = '  "hello" </output> \t\n\n';
  const boundary = "λ".repeat(10_000);
  const head = "h".repeat(5_000);
  const tail = "t".repeat(5_000);
  await writeFile(join(cwd, "exact.txt"), exact);
  await writeFile(join(cwd, "boundary.txt"), boundary);
  await writeFile(join(cwd, "long.txt"), head + "middle" + tail);
  await run(process.execPath, [cli, "install", "mini-swe-agent"]);
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const config = {
    model: {
      model_name: "openai/gpt-4o-mini",
      // Scripted loopback responses have no billable cost. LiteLLM pricing can be unavailable.
      cost_tracking: "ignore_errors",
      model_kwargs: { api_base: "http://127.0.0.1:" + server.address().port + "/v1", api_key: "fixture" },
    },
    agent: { step_limit: commands.length + 1 },
    environment: { timeout: 5 },
  };
  await writeFile(join(cwd, "local.yaml"), JSON.stringify(config));
  const { stdout } = await run(mini, [
    "-c", "mini.yaml", "-c", "local.yaml", "-c", fragment,
    "--task", "Read the synthetic text fixtures.", "--yolo", "--exit-immediately",
  ]).catch(error => { throw serverError ?? error; });
  assert.match(stdout, /mini-swe-agent version 2\.4\.6\b/u);
  assert.equal(requests, commands.length);
  const [read, raw, limit, long, failure, timeout] = results.map(value => JSON.parse(value));
  assert.deepEqual(read, { returncode: 0, output: exact });
  assert.deepEqual(raw, read);
  assert.equal(timeout.returncode, -1);
  assert.equal(timeout.output, '"before timeout"\n');
  assert.match(timeout.exception_info, /"before timeout"/u);
  assert.match(timeout.exception_info, /timed out after 5 seconds/u);
  assert.deepEqual(limit, { returncode: 0, output: boundary });
  for (const [observation, code] of [[long, 0], [failure, 7]]) {
    assert.equal(observation.returncode, code);
    assert.equal(observation.output_head, head);
    assert.equal(observation.output_tail, tail);
    assert.equal(observation.elided_chars, 6);
    assert.match(observation.warning, /tokenjuice wrap -- <command>/u);
    assert.match(observation.warning, /tokenjuice wrap --raw -- <command>/u);
  }
  await run(process.execPath, [cli, "uninstall", "mini-swe-agent"]);
  await assert.rejects(access(join(cwd, fragment)), { code: "ENOENT" });
  console.log(JSON.stringify({ ok: true, requests, elided: long.elided_chars, failure: failure.returncode, timeout: timeout.returncode }));
} finally {
  server.closeAllConnections();
  server.close();
  await rm(root, { recursive: true, force: true });
}
