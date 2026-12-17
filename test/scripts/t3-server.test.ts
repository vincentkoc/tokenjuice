import { EventEmitter } from "node:events";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { waitForT3Server } from "../../scripts/t3-server.mjs";

vi.mock("node:fs/promises", () => ({ readFile: vi.fn<typeof readFile>() }));
vi.mock("node:timers/promises", () => ({ setTimeout: vi.fn<typeof delay>() }));

const daemon = () => Object.assign(new EventEmitter(), { pid: 123, exitCode: null, signalCode: null });
const origin = "http://127.0.0.1:8123";
const missing = Object.assign(new Error("no record"), { code: "ENOENT" });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["performance"] });
  vi.mocked(delay).mockImplementation(async (ms = 0) => { vi.advanceTimersByTime(ms); });
});

afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});

it("waits past 30 seconds for the child to replace a stale record", async () => {
  vi.mocked(readFile).mockRejectedValueOnce(missing).mockImplementation(async () =>
    JSON.stringify({ pid: performance.now() < 32_000 ? 456 : 123, origin }));
  await waitForT3Server(daemon(), "fixture", 8123);
  expect(performance.now()).toBe(32_000);
});

it("rejects a runtime record for a different origin", async () => {
  vi.mocked(readFile).mockResolvedValue(JSON.stringify({ pid: 123, origin }));
  await expect(waitForT3Server(daemon(), "fixture", 8124)).rejects.toThrow(/8124/u);
  expect(delay).not.toHaveBeenCalled();
});

it("stops waiting as soon as the child exits", async () => {
  const child = daemon();
  vi.mocked(readFile).mockImplementation(async () => {
    Object.assign(child, { exitCode: 1 });
    throw missing;
  });
  await expect(waitForT3Server(child, "fixture", 8123)).rejects.toThrow(/must remain running/u);
  expect(readFile).toHaveBeenCalledTimes(1);
});

it.each(["no record", "stale PID"])("bounds the readiness wait with %s", async (reason) => {
  if (reason === "no record") vi.mocked(readFile).mockRejectedValue(missing);
  else vi.mocked(readFile).mockResolvedValue(JSON.stringify({ pid: 456, origin }));
  await expect(waitForT3Server(daemon(), "fixture", 8123)).rejects.toThrow(`within 90s (${reason})`);
  expect(performance.now()).toBe(90_000);
});
