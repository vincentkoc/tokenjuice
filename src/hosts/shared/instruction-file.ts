import { randomUUID } from "node:crypto";
import { lstat, mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

export type InstructionFileSnapshot = {
  text: string;
  exists: boolean;
};

export type WriteInstructionFileResult<PathKey extends string = "filePath"> = Record<PathKey, string> & {
  backupPath?: string;
};

export type RemoveInstructionFileResult<PathKey extends string = "filePath"> = Record<PathKey, string> & {
  removed: boolean;
};

type GuidanceIssueCheck = {
  requiredText: string;
  missingIssue: string;
};

type ForbiddenGuidanceCheck = {
  forbiddenText: string;
  presentIssue: string;
};

export type GuidanceIssueOptions = {
  required: GuidanceIssueCheck[];
  forbidden?: ForbiddenGuidanceCheck[];
};

export async function readInstructionFile(filePath: string): Promise<InstructionFileSnapshot> {
  try {
    return { text: await readFile(filePath, "utf8"), exists: true };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { text: "", exists: false };
    }
    throw error;
  }
}

async function writeInstructionFileAtomically(filePath: string, text: string): Promise<void> {
  const tempDir = await mkdtemp(join(dirname(filePath), ".tokenjuice-"));
  const tempPath = join(tempDir, "write");
  try {
    await writeFile(tempPath, text, { encoding: "utf8", flag: "wx" });
    await rename(tempPath, filePath);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

export async function findSafeInstructionBackupPath(
  filePath: string,
  symlinkError: (backupPath: string) => string = (candidate) =>
    `cannot write instruction backup ${candidate}; tokenjuice will not write through instruction symlinks`,
): Promise<string> {
  let suffix = 0;
  while (true) {
    const candidate = suffix === 0 ? `${filePath}.bak` : `${filePath}.bak.${suffix}`;
    try {
      const stats = await lstat(candidate);
      if (stats.isSymbolicLink()) {
        throw new Error(symlinkError(candidate));
      }
      suffix += 1;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return candidate;
      }
      throw error;
    }
  }
}

export async function assertSafeInstructionBackupPath(filePath: string): Promise<void> {
  try {
    await lstat(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return;
    }
    throw error;
  }
  await findSafeInstructionBackupPath(filePath);
}

async function writeInstructionBackup(filePath: string, text: string): Promise<string> {
  while (true) {
    const backupPath = await findSafeInstructionBackupPath(filePath);
    try {
      await writeFile(backupPath, text, { encoding: "utf8", flag: "wx" });
      return backupPath;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "EEXIST") {
        continue;
      }
      throw error;
    }
  }
}

export async function writeInstructionFile(filePath: string, text: string): Promise<WriteInstructionFileResult> {
  const existing = await readInstructionFile(filePath);
  await mkdir(dirname(filePath), { recursive: true });
  let backupPath: string | undefined;
  if (existing.exists) {
    backupPath = await writeInstructionBackup(filePath, existing.text);
  }

  await writeInstructionFileAtomically(filePath, text);
  return {
    filePath,
    ...(backupPath ? { backupPath } : {}),
  };
}

export function createRestorableInstructionCommands(config: {
  buildText: (options?: { restoreBackupSuffix?: string | undefined }) => string;
  isManagedText: (text: string) => boolean;
  isLegacyText?: (text: string) => boolean;
  readRestoreBackupSuffix: (text: string) => string | undefined;
  writeWithoutBackup: (filePath: string, text: string) => Promise<void>;
}) {
  function matchesTemplate(text: string): boolean {
    return config.isManagedText(text) && (
      text === config.buildText({ restoreBackupSuffix: config.readRestoreBackupSuffix(text) })
      || config.isLegacyText?.(text) === true
    );
  }

  async function checkBackup(backupPath: string): Promise<void> {
    const entry = await lstat(backupPath).catch(error => {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      return undefined;
    });
    if (!entry?.isFile()) {
      throw new Error(`instruction backup is missing or not a regular file: ${backupPath}`);
    }
    const backup = await readInstructionFile(backupPath);
    if (!backup.exists || matchesTemplate(backup.text)) {
      throw new Error(`cannot restore instructions from missing or generated backup: ${backupPath}`);
    }
  }

  return {
    async install(filePath: string): Promise<WriteInstructionFileResult> {
      const existing = await readInstructionFile(filePath);
      if (existing.exists && matchesTemplate(existing.text)) {
        const restoreBackupSuffix = config.readRestoreBackupSuffix(existing.text);
        if (restoreBackupSuffix) await checkBackup(filePath + restoreBackupSuffix);
        if (existing.text === config.buildText({ restoreBackupSuffix })) {
          return { filePath };
        }

        return writeInstructionFile(filePath, config.buildText({ restoreBackupSuffix }));
      }

      if (existing.exists) {
        const backupPath = await findAvailableBackupPath(filePath);
        await writeFile(backupPath, existing.text, { encoding: "utf8", flag: "wx" });
        await config.writeWithoutBackup(
          filePath,
          config.buildText({ restoreBackupSuffix: backupPath.slice(filePath.length) }),
        );
        return { filePath, backupPath };
      }

      return writeInstructionFile(filePath, config.buildText());
    },
    async uninstall(filePath: string): Promise<RemoveInstructionFileResult> {
      const existing = await readInstructionFile(filePath);
      if (!existing.exists || !matchesTemplate(existing.text)) {
        return { filePath, removed: false };
      }

      const restoreBackupSuffix = config.readRestoreBackupSuffix(existing.text);
      if (restoreBackupSuffix) {
        const backupPath = `${filePath}${restoreBackupSuffix}`;
        await checkBackup(backupPath);
        await rename(backupPath, filePath);
        return { filePath, removed: true };
      }

      return removeInstructionFile(filePath);
    },
  };
}

export async function installManagedInstructionFile(
  filePath: string,
  text: string,
  isManagedText: (text: string) => boolean,
): Promise<WriteInstructionFileResult> {
  const existing = await readInstructionFile(filePath);
  if (existing.exists && isManagedText(existing.text)) {
    if (existing.text === text) {
      return { filePath };
    }

    const primaryBackupPath = `${filePath}.bak`;
    const primaryBackup = await readInstructionFile(primaryBackupPath);
    const backupPath = primaryBackup.exists && !isManagedText(primaryBackup.text)
      ? `${filePath}.tokenjuice.bak`
      : primaryBackupPath;
    await writeFile(backupPath, existing.text, "utf8");
    await mkdir(dirname(filePath), { recursive: true });
    const tempPath = `${filePath}.tmp`;
    await writeFile(tempPath, text, "utf8");
    await rename(tempPath, filePath);
    return { filePath, backupPath };
  }

  return writeInstructionFile(filePath, text);
}

export async function removeInstructionFile(filePath: string): Promise<RemoveInstructionFileResult> {
  const existing = await readInstructionFile(filePath);
  if (existing.exists) {
    await rm(filePath, { force: true });
  }
  return { filePath, removed: existing.exists };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}

function matchesForbiddenText(text: string, forbiddenText: string): boolean {
  if (text.includes(forbiddenText)) {
    return true;
  }

  const commandPlaceholder = "<command>";
  const placeholderIndex = forbiddenText.indexOf(commandPlaceholder);
  if (placeholderIndex === -1) {
    return false;
  }

  const prefix = forbiddenText.slice(0, placeholderIndex).trimEnd();
  const suffix = forbiddenText.slice(placeholderIndex + commandPlaceholder.length).trimStart();
  const commandPattern = new RegExp(`${escapeRegExp(prefix)}\\s+\\S+${escapeRegExp(suffix)}`, "u");
  return commandPattern.test(text);
}

export function collectGuidanceIssues(text: string, options: GuidanceIssueOptions): string[] {
  const issues: string[] = [];
  for (const check of options.required) {
    if (!text.includes(check.requiredText)) {
      issues.push(check.missingIssue);
    }
  }
  for (const check of options.forbidden ?? []) {
    if (matchesForbiddenText(text, check.forbiddenText)) {
      issues.push(check.presentIssue);
    }
  }
  return issues;
}

/** Counts symlinks, including dangling ones, as existing entries. */
export async function pathEntryExists(filePath: string): Promise<boolean> {
  try {
    await lstat(filePath);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

/** Follows symlinks and propagates errors other than ENOENT. */
export async function pathTargetExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

/** Finds a name without reserving it; callers must use an exclusive write. */
export async function findAvailableBackupPath(filePath: string): Promise<string> {
  for (let index = 0; ; index += 1) {
    const candidate = index === 0 ? `${filePath}.bak` : `${filePath}.bak.${index}`;
    if (!(await pathEntryExists(candidate))) {
      return candidate;
    }
  }
}

export async function writeTextFileWithoutBackup(filePath: string, text: string): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.${randomUUID()}.tmp`;
  await writeFile(tempPath, text, { encoding: "utf8", flag: "wx" });
  try {
    await rename(tempPath, filePath);
  } catch (error) {
    await rm(tempPath, { force: true });
    throw error;
  }
}

export async function uninstallManagedInstructionFile(
  filePath: string,
  isManagedText: (text: string) => boolean,
  refusalMessage: string,
): Promise<RemoveInstructionFileResult> {
  const existing = await readInstructionFile(filePath);
  if (existing.exists && !isManagedText(existing.text)) {
    throw new Error(refusalMessage);
  }

  const backupPath = `${filePath}.bak`;
  const backup = await readInstructionFile(backupPath);
  if (existing.exists && backup.exists && !isManagedText(backup.text)) {
    await rm(filePath, { force: true });
    await rename(backupPath, filePath);
    return { filePath, removed: true };
  }

  return removeInstructionFile(filePath);
}
