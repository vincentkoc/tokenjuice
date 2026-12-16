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
  for (let i = 0; i < 300; i++) {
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
    }
    await delay(100);
  }
  assert.fail("private T3 server did not publish its runtime state");
}
