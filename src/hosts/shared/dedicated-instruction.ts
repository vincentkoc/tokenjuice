import { createHash } from "node:crypto";

import { findSafeInstructionBackupPath, type RemoveInstructionFileResult, type WriteInstructionFileResult } from "./instruction-file.js";
import { createSymlinkGuard } from "./path-ancestors.js";
import { readSettingsFile, removeSettingsFile, writeSettingsBackup, writeSettingsFile } from "./settings-file.js";

const rejectLink = createSymlinkGuard((path) => `cannot use a symlink as a dedicated instruction file: ${path}`);

function digest(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

type CommentStyle = "markdown" | "python";
type ManagedInstruction = { backup?: { suffix: string; hash: string } };

// Only an exact generated document can own a backup. A marker in an edited
// file is not enough to justify replacing the user's current instructions.
function installed(text: string | undefined, template: string, style: CommentStyle): ManagedInstruction | undefined {
  if (text === template) return {};
  if (!text?.startsWith(template)) return undefined;
  const note = text.slice(template.length);
  const pattern = style === "python"
    ? /^# tokenjuice:restore (\.bak(?:\.[1-9]\d*)?) ([a-f0-9]{64})\n$/u
    : /^<!-- tokenjuice:restore (\.bak(?:\.[1-9]\d*)?) ([a-f0-9]{64}) -->\n$/u;
  const match = pattern.exec(note);
  return match ? { backup: { suffix: match[1]!, hash: match[2]! } } : undefined;
}

export function matchesDedicatedInstruction(text: string, template: string, style: CommentStyle = "markdown"): boolean {
  return installed(text, template, style) !== undefined;
}

async function original(filePath: string, suffix: string, hash: string): Promise<Buffer> {
  const path = filePath + suffix;
  await rejectLink(path);
  const { data } = await readSettingsFile(path);
  if (!data || digest(data) !== hash) {
    throw new Error(`instruction backup is missing or changed: ${path}`);
  }
  return data;
}

export async function installDedicatedInstruction(
  filePath: string,
  template: string,
  { style = "markdown", previousTemplate }: { style?: CommentStyle; previousTemplate?: string } = {},
): Promise<WriteInstructionFileResult> {
  await rejectLink(filePath);
  const file = await readSettingsFile(filePath);
  const managed = installed(file.data?.toString("utf8"), template, style);
  if (managed) {
    if (managed.backup) await original(filePath, managed.backup.suffix, managed.backup.hash);
    return { filePath };
  }
  if (previousTemplate && file.data) {
    const text = file.data.toString("utf8");
    const previous = installed(text, previousTemplate, style);
    if (previous) {
      if (previous.backup) await original(filePath, previous.backup.suffix, previous.backup.hash);
      await writeSettingsFile(file, template + text.slice(previousTemplate.length));
      return { filePath };
    }
  }
  if (!file.data) {
    await writeSettingsFile(file, template);
    return { filePath };
  }
  const backupPath = await findSafeInstructionBackupPath(filePath);
  await writeSettingsBackup(file, backupPath);
  const suffix = backupPath.slice(filePath.length);
  const note = `tokenjuice:restore ${suffix} ${digest(file.data)}`;
  const comment = style === "python" ? `# ${note}\n` : `<!-- ${note} -->\n`;
  await writeSettingsFile(file, template + comment);
  return { filePath, backupPath };
}

export async function uninstallDedicatedInstruction(
  filePath: string,
  template: string,
  { style = "markdown", beforeRemove }: { style?: CommentStyle; beforeRemove?: () => Promise<void> } = {},
): Promise<RemoveInstructionFileResult> {
  await rejectLink(filePath);
  const file = await readSettingsFile(filePath);
  const managed = installed(file.data?.toString("utf8"), template, style);
  if (!managed) return { filePath, removed: false };
  const previous = managed.backup ? await original(filePath, managed.backup.suffix, managed.backup.hash) : undefined;
  // Leave the managed file available for a retry if removing its references fails.
  await beforeRemove?.();
  if (previous) {
    await writeSettingsFile(file, previous);
  } else {
    await removeSettingsFile(file);
  }
  return { filePath, removed: true };
}
