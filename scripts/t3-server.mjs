import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

// T3 logs its URL before it atomically publishes the record used by project add.
// An earlier run can leave a record in the same home after a restart.
export async function waitForT3Server(daemon, baseDir, port) {
  const path = join(baseDir, "userdata", "server-runtime.json");
  let spawnError;
  daemon.on("error", error => { spawnError = error; });
  // Starting a provider can take more than 30 seconds on a loaded runner.
  // Match the fixture command budget, but still fail immediately on process exit.
  const deadline = performance.now() + 90_000;
  let staleRecord = false;
  while (performance.now() < deadline) {
    if (spawnError) throw spawnError;
    assert.equal(daemon.exitCode, null, "private T3 server must remain running");
    assert.equal(daemon.signalCode, null, "private T3 server must not have been killed");
    const record = await readFile(path, "utf8").catch(error => {
      if (error.code !== "ENOENT") throw error;
    });
    if (record !== undefined) {
      const state = JSON.parse(record);
      if (state.pid === daemon.pid) {
        assert.equal(state.origin, `http://127.0.0.1:${port}`);
        return;
      }
      staleRecord = true;
    }
    await delay(100);
  }
  assert.fail(`private T3 server did not publish its runtime state within 90s (${staleRecord ? "stale PID" : "no record"})`);
}

// T3 0.1.16 may send a final follow-up after the last tool result. Keep
// the delivery check strict on each tool turn, including the failure.
export function assertT3ToolProgress(cases, observed, requestNumber) {
  assert.ok(requestNumber <= cases.length + 2, "unexpected extra T3 model request");
  const expected = cases.slice(0, requestNumber - 1).map(item => item.id);
  assert.deepEqual([...observed.keys()], expected, "each result must reach the next model request in order");
}
