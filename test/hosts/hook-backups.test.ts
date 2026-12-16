import { mkdtemp, open, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { installCopilotAgentHook, uninstallCopilotAgentHook } from "../../src/hosts/copilot-agent/index.js";
import { installCopilotCliHook, uninstallCopilotCliHook } from "../../src/hosts/copilot-cli/index.js";
import { installGeminiCliHook, uninstallGeminiCliHook } from "../../src/hosts/gemini-cli/index.js";
import { installQwenCodeHook, uninstallQwenCodeHook } from "../../src/hosts/qwen-code/index.js";
import { installVscodeCopilotHook, uninstallVscodeCopilotHook } from "../../src/hosts/vscode-copilot/index.js";

async function readHookFile(path: string) {
  const file = await open(path, "r");
  try {
    return { inode: (await file.stat()).ino, contents: await file.readFile("utf8") };
  } finally {
    await file.close();
  }
}

const hosts = [
  { name: "copilot-agent", install: installCopilotAgentHook, uninstall: uninstallCopilotAgentHook },
  { name: "copilot-cli", install: installCopilotCliHook, uninstall: uninstallCopilotCliHook },
  { name: "gemini-cli", install: installGeminiCliHook, uninstall: uninstallGeminiCliHook },
  { name: "qwen-code", install: installQwenCodeHook, uninstall: uninstallQwenCodeHook },
  { name: "vscode-copilot", install: installVscodeCopilotHook, uninstall: uninstallVscodeCopilotHook },
];

describe.skipIf(process.platform === "win32")("JSON hook backups", () => {
  for (const host of hosts) {
    it(`${host.name} leaves prior backups alone and skips unchanged reinstalls`, async ({ onTestFinished }) => {
      const dir = await mkdtemp(join(tmpdir(), "tokenjuice-hook-backups-"));
      onTestFinished(() => rm(dir, { recursive: true, force: true }));
      const path = join(dir, "hooks.json");
      const original = '{"example":"retained","version":1,"hooks":{}}\r\n';
      await writeFile(path, original);
      await writeFile(`${path}.bak`, "earlier backup\n");
      await writeFile(`${path}.bak.1`, "previous backup\n");

      const options = { local: true, binaryPath: join(dir, "tokenjuice") };
      expect((await host.install(path, options)).backupPath).toBe(`${path}.bak.2`);
      const installed = await readHookFile(path);
      const files = (await readdir(dir)).sort();
      expect((await host.install(path, options)).backupPath).toBeUndefined();
      expect(await readHookFile(path)).toEqual(installed);
      expect((await readdir(dir)).sort()).toEqual(files);

      await host.uninstall(path);
      expect(JSON.parse(await readFile(path, "utf8")).example).toBe("retained");
      expect(await readFile(`${path}.bak`, "utf8")).toBe("earlier backup\n");
      expect(await readFile(`${path}.bak.1`, "utf8")).toBe("previous backup\n");
      expect(await readFile(`${path}.bak.2`, "utf8")).toBe(original);
    });
  }
});
