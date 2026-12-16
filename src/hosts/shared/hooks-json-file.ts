import { readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { findAvailableBackupPath, writeTextFileWithoutBackup } from "./instruction-file.js";
import { readSettingsFile, writeSettingsBackup } from "./settings-file.js";

export type HooksSettings = Record<string, unknown> & {
  hooks: Record<string, unknown>;
};

// Copilot hook files share ~/.copilot/hooks; callers choose distinct filenames.

export type CopilotHooksConfig = Record<string, unknown> & {
  version?: number;
  disableAllHooks?: boolean;
  hooks: Record<string, unknown>;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function sanitizeHooksSettings(raw: unknown): HooksSettings {
  if (!isRecord(raw)) {
    return { hooks: {} };
  }
  return {
    ...raw,
    hooks: isRecord(raw.hooks) ? { ...raw.hooks } : {},
  };
}

export function sanitizeCopilotHooksConfig(raw: unknown): CopilotHooksConfig {
  if (!isRecord(raw)) {
    return { version: 1, hooks: {} };
  }
  return {
    ...raw,
    version: typeof raw.version === "number" ? raw.version : 1,
    hooks: isRecord(raw.hooks) ? { ...raw.hooks } : {},
  };
}

export async function readHooksSettings(settingsPath: string): Promise<{ config: HooksSettings; exists: boolean }> {
  try {
    const rawText = await readFile(settingsPath, "utf8");
    return { config: sanitizeHooksSettings(JSON.parse(rawText) as unknown), exists: true };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { config: { hooks: {} }, exists: false };
    }
    throw error;
  }
}

export async function readJsonHooksConfig<Config>(
  filePath: string,
  label: string,
  sanitize: (raw: unknown) => Config,
  missingConfig: Config,
): Promise<{ config: Config; exists: boolean }> {
  try {
    const rawText = await readFile(filePath, "utf8");
    const parsed = JSON.parse(rawText) as unknown;
    return { config: sanitize(parsed), exists: true };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { config: missingConfig, exists: false };
    }
    throw new Error(`failed to read ${label} from ${filePath}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function readCopilotHooksConfig(
  hooksPath: string,
  hostLabel: string,
): Promise<{ config: CopilotHooksConfig; exists: boolean }> {
  try {
    const rawText = await readFile(hooksPath, "utf8");
    const parsed = JSON.parse(rawText) as unknown;
    return { config: sanitizeCopilotHooksConfig(parsed), exists: true };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { config: { version: 1, hooks: {} }, exists: false };
    }
    throw new Error(
      `failed to read ${hostLabel} hooks from ${hooksPath}: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
}

export async function loadHooksForInstall<Config>(
  path: string,
  label: string,
  sanitize: (value: unknown) => Config,
): Promise<{ config: Config; save: () => Promise<string | undefined> }> {
  try {
    const file = await readSettingsFile(path);
    const config = sanitize(file.data ? JSON.parse(file.data.toString("utf8")) as unknown : undefined);
    return {
      config,
      async save() {
        const text = `${JSON.stringify(config, null, 2)}\n`;
        if (file.data?.equals(Buffer.from(text))) {
          return undefined;
        }

        let backupPath: string | undefined;
        if (file.data) {
          backupPath = await findAvailableBackupPath(path);
          await writeSettingsBackup(file, backupPath);
        }
        // These installers replace the hook file itself, including when it is a link.
        await writeTextFileWithoutBackup(path, text);
        return backupPath;
      },
    };
  } catch (error) {
    throw new Error(`failed to load ${label} from ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function writeCopilotHooksConfigAtomic(
  hooksPath: string,
  config: CopilotHooksConfig,
): Promise<void> {
  const tempPath = `${hooksPath}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(config, null, 2)}\n`, "utf8");
  await rename(tempPath, hooksPath);
}

// Scan every sibling `*.json` in `hooksDir`, skipping the canonical
// install path, and return those that contain a tokenjuice entry
// matching `isTokenjuiceCommand`. Used by doctor to surface stray
// installs that would otherwise be silently double-loaded by the
// host's hook scanner.
export async function findStrayTokenjuiceHookFiles(
  hooksDir: string,
  canonicalPath: string,
  isTokenjuiceCommand: (command: string) => boolean,
): Promise<string[]> {
  let entries: string[];
  try {
    entries = await readdir(hooksDir);
  } catch {
    return [];
  }

  const stray: string[] = [];
  for (const entry of entries) {
    if (!entry.endsWith(".json")) {
      continue;
    }
    const candidate = join(hooksDir, entry);
    if (candidate === canonicalPath) {
      continue;
    }
    try {
      const rawText = await readFile(candidate, "utf8");
      const parsed = JSON.parse(rawText) as unknown;
      const config = sanitizeCopilotHooksConfig(parsed);
      if (hasTokenjuiceCommand(config, isTokenjuiceCommand)) {
        stray.push(candidate);
      }
    } catch {
      // ignore unreadable/invalid files
    }
  }
  return stray;
}

function hasTokenjuiceCommand(
  config: CopilotHooksConfig,
  isTokenjuiceCommand: (command: string) => boolean,
): boolean {
  const commandFields = ["command", "bash", "powershell"] as const;
  for (const bucket of Object.values(config.hooks)) {
    if (!Array.isArray(bucket)) {
      continue;
    }
    for (const entry of bucket) {
      if (!isRecord(entry)) {
        continue;
      }
      for (const field of commandFields) {
        const command = entry[field];
        if (typeof command === "string" && isTokenjuiceCommand(command)) {
          return true;
        }
      }
    }
  }
  return false;
}

// Keep unchanged group identities so callers can detect actual settings edits.
export function pruneHookGroups(
  groups: unknown[],
  isTokenjuiceHookEntry: (hook: unknown) => boolean,
): unknown[] {
  const pruned: unknown[] = [];
  for (const group of groups) {
    if (!isRecord(group) || !Array.isArray(group.hooks)) {
      pruned.push(group);
      continue;
    }
    const retainedHooks = group.hooks.filter((hook) => !isTokenjuiceHookEntry(hook));
    if (retainedHooks.length === 0) {
      continue;
    }
    if (retainedHooks.length === group.hooks.length) {
      pruned.push(group);
      continue;
    }
    pruned.push({ ...group, hooks: retainedHooks });
  }
  return pruned;
}

export function findHookCommand(
  groups: unknown[],
  isOwnedHook: (hook: unknown) => boolean,
): string | undefined {
  for (const group of groups) {
    if (!isRecord(group) || !Array.isArray(group.hooks)) {
      continue;
    }
    for (const hook of group.hooks) {
      if (isOwnedHook(hook)) {
        return (hook as { command: string }).command;
      }
    }
  }
  return undefined;
}

export function removeHookEntriesFromEvent(
  config: HooksSettings,
  event: string,
  isOwnedHook: (hook: unknown) => boolean,
): number {
  let removed = 0;
  const retainedGroups: unknown[] = [];
  const groups = config.hooks[event];
  for (const group of Array.isArray(groups) ? groups : []) {
    if (!isRecord(group) || !Array.isArray(group.hooks)) {
      retainedGroups.push(group);
      continue;
    }
    const retainedHooks = group.hooks.filter((hook) => {
      const remove = isOwnedHook(hook);
      if (remove) {
        removed += 1;
      }
      return !remove;
    });
    if (retainedHooks.length > 0) {
      retainedGroups.push({ ...group, hooks: retainedHooks });
    }
  }
  if (retainedGroups.length > 0) config.hooks[event] = retainedGroups;
  else delete config.hooks[event];
  return removed;
}
