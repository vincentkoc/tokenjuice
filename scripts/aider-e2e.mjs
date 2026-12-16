#!/usr/bin/env node

import assert from "node:assert/strict";
import { access, mkdir, mkdtemp, readFile, realpath, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createProcessRunner, removeReadOnlyFixture } from "./e2e-process.mjs";

assert.ok(process.argv[2], "pass the aider executable from aider-chat 0.86.2");
const aider = resolve(process.argv[2]);
const cli = fileURLToPath(new URL("../dist/cli/main.js", import.meta.url));
const home = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-aider-e2e-")));
const cwd = join(home, "project");
const convention = "CONVENTIONS.tokenjuice.md";
const config = join(cwd, ".aider.conf.yml");
const env = {
  HOME: home,
  PATH: [dirname(process.execPath), "/usr/bin", "/bin"].join(":"),
  TMPDIR: join(home, "tmp"),
  SHELL: "/bin/bash",
  NO_COLOR: "1",
  TERM: "dumb",
  LANG: "en_US.UTF-8",
  LITELLM_LOCAL_MODEL_COST_MAP: "True",
  OPENAI_API_KEY: "fixture-only",
  DO_NOT_TRACK: "1",
  TOKENJUICE_STATS: "0",
};
const run = createProcessRunner({ cwd, env });
let error;
const requests = [];
const server = createServer(async (req, res) => {
  try {
    assert.equal(req.url, "/v1/chat/completions");
    let body = "";
    for await (const part of req) body += part;
    const { messages, model, stream } = JSON.parse(body);
    assert.equal(model, "gpt-4o");
    assert.ok(!stream);
    requests.push(messages);
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({
      id: "chatcmpl-fixture", object: "chat.completion", model, created: 1,
      choices: [{ index: 0, message: { role: "assistant", content: "fixture complete" }, finish_reason: "stop" }],
      usage: { prompt_tokens: 35, completion_tokens: 2, total_tokens: 37 },
    }));
  } catch (cause) {
    error ??= cause;
    res.writeHead(400).end();
  }
});

async function session(expected, ...flags) {
  const count = requests.length;
  const { stdout } = await run(aider, [
    "--no-check-update", "--no-show-release-notes", "--no-show-model-warnings",
    "--no-analytics", "--no-pretty", "--no-stream", "--no-git",
    "--no-auto-commits", "--model", "gpt-4o", "--message", "Reply with fixture complete.", ...flags,
  ]).catch(cause => { throw error ?? cause; });
  assert.ifError(error);
  assert.match(stdout, /fixture complete/u);
  assert.equal(requests.length, count + 1);
  const prompt = JSON.stringify(requests.at(-1));
  assert.equal(prompt.includes("tokenjuice wrap -- <command>"), expected);
  assert.equal(prompt.includes("tokenjuice wrap --raw -- <command>"), expected);
}

try {
  await mkdir(cwd);
  await mkdir(env.TMPDIR);
  // Supply fixture metadata locally so Aider never needs a pricing download.
  const cache = join(home, ".aider", "caches");
  await mkdir(cache, { recursive: true });
  const models = Object.fromEntries(["gpt-4o", "gpt-4o-mini"].map(name =>
    [name, { max_input_tokens: 8192, max_output_tokens: 512, litellm_provider: "openai", mode: "chat" }]));
  await writeFile(join(cache, "model_prices_and_context_window.json"), JSON.stringify(models));
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  env.OPENAI_API_BASE = `http://127.0.0.1:${server.address().port}/v1`;
  env.OPENAI_BASE_URL = env.OPENAI_API_BASE;
  assert.match((await run(aider, ["--version"])).stdout, /\b0\.86\.2\b/u);
  await run(process.execPath, [cli, "install", "aider"]);
  await run(process.execPath, [cli, "doctor", "aider"]);
  await session(false);
  await session(true, "--read", convention);
  const readConfig = `read: [${convention}]\n`;
  await writeFile(config, readConfig);
  await session(true);
  await run(process.execPath, [cli, "uninstall", "aider"]);
  await assert.rejects(access(join(cwd, convention)), { code: "ENOENT" });
  assert.equal(await readFile(config, "utf8"), readConfig);
  // The caller owns the read setting and removes it separately.
  await writeFile(config, "read: []\n");
  await session(false);
  console.log(JSON.stringify({ ok: true, requests: requests.length, explicitRead: true, configRead: true }));
} finally {
  server.closeAllConnections();
  server.close();
  await removeReadOnlyFixture(home);
}
