import { createHash } from "node:crypto";
import { lstat, rename, writeFile } from "node:fs/promises";

import { pathEntryExists, readInstructionFile, removeInstructionFile, writeTextFileWithoutBackup } from "./instruction-file.js";
import type { RemoveInstructionFileResult, WriteInstructionFileResult } from "./instruction-file.js";

async function chooseBackupSuffix(filePath: string): Promise<string> {
  if (!await pathEntryExists(filePath + ".bak")) return ".bak";
  if (!await pathEntryExists(filePath + ".tokenjuice.bak")) return ".tokenjuice.bak";

  for (let index = 1; ; index += 1) {
    const suffix = `.tokenjuice-${index}.bak`;
    if (!await pathEntryExists(filePath + suffix)) {
      return suffix;
    }
  }
}

export function createRestorableRuleCommands(config: {
  buildText: (options?: { restoreBackupSuffix?: string | undefined }) => string;
  isManagedText: (text: string) => boolean;
  isLegacyText?: (text: string) => boolean;
  readRestoreBackupSuffix: (text: string) => string | undefined;
  refusalMessage: (filePath: string) => string;
}) {
  function generated(text: string) {
    if (!config.isManagedText(text)) return undefined;
    const note = /<!-- tokenjuice:rule-backup=([a-f0-9]{64}) -->\n$/u.exec(text);
    const body = note ? text.slice(0, note.index) : text;
    const suffix = config.readRestoreBackupSuffix(body);
    if (suffix && !/^\.(?:bak|tokenjuice(?:-[1-9]\d*)?\.bak)$/u.test(suffix)) return undefined;
    if (note && !suffix) return undefined;
    if (body !== config.buildText({ restoreBackupSuffix: suffix }) && !config.isLegacyText?.(body)) return undefined;
    return { body, suffix, digest: note?.[1] };
  }

  function backupDigest(suffix: string, original: string): string {
    return createHash("sha256").update(suffix).update("\0").update(original).digest("hex");
  }

  async function checkBackup(filePath: string, suffix: string, digest?: string): Promise<string> {
    const backupPath = filePath + suffix;
    const entry = await lstat(backupPath).catch(error => {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      return undefined;
    });
    if (!entry?.isFile()) {
      throw new Error(`rule backup is missing or not a regular file: ${backupPath}`);
    }
    const backup = await readInstructionFile(backupPath);
    if (!backup.exists || generated(backup.text)) {
      throw new Error(`cannot restore rule from missing or generated backup: ${backupPath}`);
    }
    // Older releases recorded just the suffix. New installs also bind it to the original text.
    if (digest && digest !== backupDigest(suffix, backup.text)) {
      throw new Error(`rule backup does not match the installation: ${backupPath}`);
    }
    return backup.text;
  }

  async function install(filePath: string): Promise<WriteInstructionFileResult> {
    const existing = await readInstructionFile(filePath);
    if (!existing.exists) {
      await writeTextFileWithoutBackup(filePath, config.buildText());
      return { filePath };
    }
    const managed = generated(existing.text);
    const original = managed?.suffix ? await checkBackup(filePath, managed.suffix, managed.digest) : existing.text;
    if (managed && managed.body === config.buildText({ restoreBackupSuffix: managed.suffix })) return { filePath };
    const nextSuffix = await chooseBackupSuffix(filePath);
    const suffix = managed ? managed.suffix : nextSuffix;
    const body = config.buildText({ restoreBackupSuffix: suffix });

    // A legacy upgrade keeps its original restore target and backs up the older generated rule separately.
    const backupPath = filePath + nextSuffix;
    await writeFile(backupPath, existing.text, { encoding: "utf8", flag: "wx" });
    const note = suffix ? `<!-- tokenjuice:rule-backup=${backupDigest(suffix, original)} -->\n` : "";
    await writeTextFileWithoutBackup(filePath, body + note);
    return { filePath, backupPath };
  }

  async function uninstall(filePath: string): Promise<RemoveInstructionFileResult> {
    const existing = await readInstructionFile(filePath);
    if (existing.exists && !config.isManagedText(existing.text)) {
      throw new Error(config.refusalMessage(filePath));
    }
    const managed = generated(existing.text);
    if (!managed) return { filePath, removed: false };
    if (managed.suffix) {
      await checkBackup(filePath, managed.suffix, managed.digest);
      await rename(filePath + managed.suffix, filePath);
      return { filePath, removed: true };
    }
    return removeInstructionFile(filePath);
  }

  return { install, uninstall };
}
