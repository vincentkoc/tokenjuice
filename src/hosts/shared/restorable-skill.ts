import { rename, writeFile } from "node:fs/promises";

import {
  findAvailableBackupPath,
  readInstructionFile,
  removeInstructionFile,
  writeTextFileWithoutBackup,
  type RemoveInstructionFileResult,
  type WriteInstructionFileResult,
} from "./instruction-file.js";

type RestorableSkillConfig = {
  buildSkill: (options?: { restoreBackupSuffix?: string | undefined }) => string;
  isManagedText: (text: string) => boolean;
  readRestoreBackupSuffix: (text: string) => string | undefined;
  rejectSkillSymlink: (path: string) => Promise<void>;
  rejectInstallSidecarSymlinks: (path: string) => Promise<void>;
};

export function createRestorableSkillCommands(config: RestorableSkillConfig) {
  function isGenerated(text: string): boolean {
    return config.isManagedText(text)
      && text === config.buildSkill({ restoreBackupSuffix: config.readRestoreBackupSuffix(text) });
  }

  return {
    async install(skillPath: string): Promise<WriteInstructionFileResult<"skillPath">> {
      await config.rejectInstallSidecarSymlinks(skillPath);
      const existing = await readInstructionFile(skillPath);
      if (existing.exists && isGenerated(existing.text)) {
        return { skillPath };
      }

      if (existing.exists) {
        const backupPath = await findAvailableBackupPath(skillPath);
        await writeFile(backupPath, existing.text, { encoding: "utf8", flag: "wx" });
        await writeTextFileWithoutBackup(
          skillPath,
          config.buildSkill({ restoreBackupSuffix: backupPath.slice(skillPath.length) }),
        );
        return { skillPath, backupPath };
      }

      await writeTextFileWithoutBackup(skillPath, config.buildSkill());
      return { skillPath };
    },
    async uninstall(skillPath: string): Promise<RemoveInstructionFileResult<"skillPath">> {
      const existing = await readInstructionFile(skillPath);
      if (!existing.exists || !config.isManagedText(existing.text)) {
        return { skillPath, removed: false };
      }
      const restoreBackupSuffix = config.readRestoreBackupSuffix(existing.text);
      const backupPath = restoreBackupSuffix && skillPath + restoreBackupSuffix;
      if (backupPath) await config.rejectSkillSymlink(backupPath);
      if (!isGenerated(existing.text)) {
        return { skillPath, removed: false };
      }
      if (backupPath) {
        const backup = await readInstructionFile(backupPath);
        if (!backup.exists || isGenerated(backup.text)) {
          throw new Error(`cannot restore skill from missing or generated backup: ${backupPath}`);
        }
        await rename(backupPath, skillPath);
        return { skillPath, removed: true };
      }
      const result = await removeInstructionFile(skillPath);
      return { skillPath: result.filePath, removed: result.removed };
    },
  };
}
