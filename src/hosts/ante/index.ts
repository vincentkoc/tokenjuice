import { lstat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

import { findGitRoot } from "../shared/project-root.js";
import { shellQuote } from "../shared/hook-command.js";

import { createMarkerInstructionCommands } from "../shared/marker-instructions.js";
import { buildTokenjuiceGuidanceBullets } from "../shared/instruction-guidance.js";
import type { InstructionsDoctorReport } from "../shared/instruction-doctor.js";
import type { RemoveInstructionFileResult, WriteInstructionFileResult } from "../shared/instruction-file.js";
import { readInstructionFile } from "../shared/instruction-file.js";

import { doctorMarkerInstructions } from "../shared/marker-instruction-doctor.js";

export type AnteInstructionsOptions = {
  projectDir?: string;
};

export type InstallAnteInstructionsResult = WriteInstructionFileResult<"instructionsPath">;

export type UninstallAnteInstructionsResult = RemoveInstructionFileResult<"instructionsPath">;

export type AnteDoctorReport = InstructionsDoctorReport;

const TOKENJUICE_ANTE_FIX_COMMAND = "tokenjuice install ante";
const TOKENJUICE_ANTE_BEGIN = "<!-- tokenjuice:ante begin -->";
const TOKENJUICE_ANTE_END = "<!-- tokenjuice:ante end -->";
const TOKENJUICE_ANTE_ADVISORY = "Ante support is beta and instruction-based; Ante loads project AGENTS.md but still owns command execution.";

function getExplicitProjectDir(options: AnteInstructionsOptions = {}): string | undefined {
  return options.projectDir;
}

async function resolveProjectDir(options: AnteInstructionsOptions = {}): Promise<string> {
  const explicitProjectDir = getExplicitProjectDir(options);
  if (explicitProjectDir) {
    return resolve(explicitProjectDir);
  }

  return (await findGitRoot(process.cwd())) ?? resolve(process.cwd());
}

type AnteInstructionsTarget = {
  instructionsPath: string;
  scope: "project" | "inherited" | "explicit";
};

async function resolveInstructionsTarget(instructionsPath: string | undefined, options: AnteInstructionsOptions): Promise<AnteInstructionsTarget> {
  if (instructionsPath !== undefined) return { instructionsPath, scope: "explicit" };
  const root = await resolveProjectDir(options);
  let current = options.projectDir ? root : resolve(process.cwd());
  let outsideProject = false;
  while (true) {
    for (const name of ["AGENTS.md", "CLAUDE.md"]) {
      const path = join(current, name);
      try {
        await lstat(path);
        return { instructionsPath: path, scope: outsideProject ? "inherited" : "project" };
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      }
    }
    const parent = dirname(current);
    if (current === parent) break;
    if (current === root) outsideProject = true;
    current = parent;
  }
  return { instructionsPath: join(root, "AGENTS.md"), scope: "project" };
}

function assertWritableTarget(target: AnteInstructionsTarget): void {
  if (target.scope === "inherited") {
    throw new Error(`Ante inherits instructions outside the project: ${target.instructionsPath}. Pass its path explicitly as tokenjuice <action> ante <instructions-path>, or create project instructions before installing.`);
  }
}

const TOKENJUICE_ANTE_BLOCK = [
  TOKENJUICE_ANTE_BEGIN,
  "## tokenjuice terminal output compaction",
  "",
  ...buildTokenjuiceGuidanceBullets({
    wrapBullet: "- When running terminal commands through Ante, prefer `tokenjuice wrap -- <command>` for commands likely to produce long output.",
  }),
  TOKENJUICE_ANTE_END,
].join("\n");

const TOKENJUICE_ANTE_BLOCK_CONFIG = {
  beginMarker: TOKENJUICE_ANTE_BEGIN,
  endMarker: TOKENJUICE_ANTE_END,
  block: TOKENJUICE_ANTE_BLOCK,
  preserveSurroundingText: true,
};

const markerInstructions = createMarkerInstructionCommands("ante", TOKENJUICE_ANTE_BLOCK_CONFIG);

export async function installAnteInstructions(
  instructionsPath?: string,
  options: AnteInstructionsOptions = {},
): Promise<InstallAnteInstructionsResult> {
  const target = await resolveInstructionsTarget(instructionsPath, options);
  assertWritableTarget(target);
  return markerInstructions.install(target.instructionsPath);
}

export async function uninstallAnteInstructions(
  instructionsPath?: string,
  options: AnteInstructionsOptions = {},
): Promise<UninstallAnteInstructionsResult> {
  const target = await resolveInstructionsTarget(instructionsPath, options);
  if (target.scope === "inherited") {
    const inherited = await readInstructionFile(target.instructionsPath);
    if (!inherited.text.includes(TOKENJUICE_ANTE_BEGIN) && !inherited.text.includes(TOKENJUICE_ANTE_END)) {
      return { instructionsPath: target.instructionsPath, removed: false };
    }
  }
  assertWritableTarget(target);
  return markerInstructions.uninstall(target.instructionsPath);
}

export async function doctorAnteInstructions(
  instructionsPath?: string,
  options: AnteInstructionsOptions = {},
): Promise<AnteDoctorReport> {
  const target = await resolveInstructionsTarget(instructionsPath, options);
  const fixCommand = target.scope === "project" ? TOKENJUICE_ANTE_FIX_COMMAND : `${TOKENJUICE_ANTE_FIX_COMMAND} ${shellQuote(target.instructionsPath)}`;
  const report = await doctorMarkerInstructions(target.instructionsPath, TOKENJUICE_ANTE_BLOCK_CONFIG, {
    configuredLabel: "Ante instructions",
    advisory: TOKENJUICE_ANTE_ADVISORY,
    fixCommand,
    malformedFixCommand: `remove unmatched tokenjuice markers from the instruction file, then run ${fixCommand}`,
    malformedMarkerIssue: "configured Ante instructions have unmatched tokenjuice markers",
  });
  if (target.scope !== "inherited") return report;
  return {
    ...report,
    status: report.status === "ok" ? "warn" : report.status,
    advisories: [...report.advisories, "Ante inherits these instructions from outside the project. Automatic install and uninstall leave them untouched; pass the instruction path explicitly to manage this file."],
  };
}
