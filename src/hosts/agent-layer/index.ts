import { basename, dirname, join, relative, resolve } from "node:path";

import { findExistingAncestor } from "../shared/path-ancestors.js";
import { createProjectDirResolver } from "../shared/project-root.js";
import { ACTIVE_DECLARATION, declarationIssue, INSTRUCTION_NAME, isInstructionName, localDeclaration } from "./declaration.js";

import {
  collectTokenjuiceGuidanceIssues,
  buildTokenjuiceGuidanceBullets,
  TOKENJUICE_WRAP_COMMAND,
} from "../shared/instruction-guidance.js";
import {
  pathTargetExists as pathExists,
  readInstructionFile,
  removeInstructionFile,
  writeInstructionFile,
} from "../shared/instruction-file.js";
import {
  type InstructionsDoctorReport,
  buildInstructionDoctorReportFields,
  instructionDoctorStatusFromIssues,
  type InstructionDoctorReportFields,
} from "../shared/instruction-doctor.js";

export type AgentLayerInstructionsOptions = {
  projectDir?: string;
};

export type InstallAgentLayerInstructionsResult = {
  instructionsPath: string;
  backupPath?: string;
  syncCommand: string;
};

export type UninstallAgentLayerInstructionsResult = {
  instructionsPath: string;
  removed: boolean;
  syncCommand: string;
};

export type AgentLayerDoctorReport = InstructionsDoctorReport;

const TOKENJUICE_AGENT_LAYER_FIX_COMMAND = "tokenjuice install agent-layer";
const TOKENJUICE_AGENT_LAYER_INIT_FIX_COMMAND = "al init && tokenjuice install agent-layer";
const TOKENJUICE_AGENT_LAYER_INSTRUCTIONS_MARKER = "tokenjuice terminal output compaction";
const TOKENJUICE_AGENT_LAYER_ADVISORY =
  "Agent Layer support is beta and instruction-based; run `al init` before install and `al sync` after install so generated client files receive the guidance.";
const TOKENJUICE_AGENT_LAYER_UNINITIALIZED_ISSUE =
  "Agent Layer project is not initialized; run `al init` before installing tokenjuice instructions";
const AGENT_LAYER_REQUIRED_PROJECT_FILES = [".agent-layer/config.toml", ".agent-layer/al.version"] as const;

const resolveProjectDir = createProjectDirResolver("AGENT_LAYER_PROJECT_DIR");

async function getAgentLayerProjectState(projectDir: string): Promise<{
  checkedPaths: string[];
  missingPaths: string[];
}> {
  const checkedPaths = AGENT_LAYER_REQUIRED_PROJECT_FILES.map((file) => join(projectDir, file));
  const exists = await Promise.all(checkedPaths.map((path) => pathExists(path)));
  return {
    checkedPaths,
    missingPaths: checkedPaths.filter((_, index) => !exists[index]),
  };
}

const INSTRUCTION_DIR = join(".agent-layer", "instructions");

async function canonicalDirectory(directory: string): Promise<string> {
  const parent = await findExistingAncestor(directory);
  return join(parent.realPath, relative(parent.path, directory));
}

async function matchesDirectory(directory: string, target: string): Promise<boolean> {
  if (directory === target) return true;
  try {
    return !relative(await canonicalDirectory(directory), target);
  } catch (error) {
    // The caller's target is already resolved. A broken candidate cannot name it.
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOTDIR" || code === "ELOOP") return false;
    throw error;
  }
}

async function instructionTarget(
  path: string | undefined,
  options: AgentLayerInstructionsOptions,
): Promise<{ file: string; projectDir?: string }> {
  const projectDir = await resolveProjectDir(options);
  const managedDir = join(projectDir, INSTRUCTION_DIR);
  const file = path ?? join(managedDir, INSTRUCTION_NAME);
  const name = basename(file);
  if (!isInstructionName(name)) return { file };

  // Resolve the directory as supplied. A symlink followed by ".." can refer to a different parent.
  const canonical = await canonicalDirectory(dirname(file));
  const projects = new Set<string>();
  for (const dir of new Set([dirname(resolve(file)), managedDir, canonical])) {
    const root = resolve(dir, "..", "..");
    if (relative(join(root, INSTRUCTION_DIR), dir)) continue;
    if (!await matchesDirectory(dir, canonical)) continue;
    if (dir !== managedDir) {
      const { missingPaths, checkedPaths } = await getAgentLayerProjectState(root);
      if (missingPaths.length === checkedPaths.length) continue;
    }
    projects.add(root);
  }

  const [owner] = projects;
  if (!owner) return { file };
  if (name !== INSTRUCTION_NAME) throw new Error("Agent Layer requires the exact filename tokenjuice.md.");
  if (projects.size === 1) return { file, projectDir: owner };

  // A 0.x project can share the file without imposing any ordering requirements.
  const declarations = await Promise.all([...projects].map(async (root) => ({ root, state: await localDeclaration(root) })));
  const linked = declarations.find(({ state }) => state === "directory-issue");
  if (linked) return { file, projectDir: linked.root };
  const ordered = declarations.filter(({ state }) => state !== "legacy");
  if (new Set(ordered.map(({ state }) => state)).size > 1) {
    throw new Error("Resolve conflicting declarations for tokenjuice.md in the projects sharing this instruction directory.");
  }
  return { file, projectDir: ordered[0]?.root ?? owner };
}

async function assertInitializedAgentLayerProject(projectDir: string): Promise<void> {
  const projectState = await getAgentLayerProjectState(projectDir);
  if (projectState.missingPaths.length === 0) {
    return;
  }

  throw new Error(
    `cannot install Agent Layer instructions because ${projectDir} is not initialized for Agent Layer; run al init first, then rerun tokenjuice install agent-layer`,
  );
}

function withProjectState(
  fields: InstructionDoctorReportFields,
  projectState?: { checkedPaths: string[]; missingPaths: string[] },
): InstructionDoctorReportFields {
  if (!projectState) {
    return fields;
  }

  return {
    ...fields,
    checkedPaths: projectState.checkedPaths,
    missingPaths: projectState.missingPaths,
  };
}

const TOKENJUICE_AGENT_LAYER_INSTRUCTIONS = [
  "# tokenjuice terminal output compaction",
  "",
  ...buildTokenjuiceGuidanceBullets({
    wrapBullet: `- When Agent Layer syncs these instructions into client configs, prefer \`${TOKENJUICE_WRAP_COMMAND}\` for terminal commands likely to produce long output.`,
  }),
  "- After editing this source instruction file, run `al sync` so generated client files receive the updated guidance.",
  "",
].join("\n");

export async function installAgentLayerInstructions(
  instructionsPath?: string,
  options: AgentLayerInstructionsOptions = {},
): Promise<InstallAgentLayerInstructionsResult> {
  const { file: resolvedInstructionsPath, projectDir } = await instructionTarget(instructionsPath || undefined, options);
  if (projectDir) {
    await assertInitializedAgentLayerProject(projectDir);
    const issue = declarationIssue(await localDeclaration(projectDir));
    if (issue) throw new Error(issue);
  }
  const existing = await readInstructionFile(resolvedInstructionsPath);
  if (existing.exists && existing.text === TOKENJUICE_AGENT_LAYER_INSTRUCTIONS) {
    return { instructionsPath: resolvedInstructionsPath, syncCommand: "al sync" };
  }

  const result = await writeInstructionFile(resolvedInstructionsPath, TOKENJUICE_AGENT_LAYER_INSTRUCTIONS);
  return {
    instructionsPath: result.filePath,
    syncCommand: "al sync",
    ...(result.backupPath ? { backupPath: result.backupPath } : {}),
  };
}

export async function uninstallAgentLayerInstructions(
  instructionsPath?: string,
  options: AgentLayerInstructionsOptions = {},
): Promise<UninstallAgentLayerInstructionsResult> {
  const { file: resolvedInstructionsPath, projectDir } = await instructionTarget(instructionsPath, options);
  if (projectDir) {
    if (!await pathExists(resolvedInstructionsPath)) {
      return { instructionsPath: resolvedInstructionsPath, removed: false, syncCommand: "al sync" };
    }
    const declaration = await localDeclaration(projectDir);
    if (declaration === "ready" || declaration === "invalid") throw new Error(ACTIVE_DECLARATION);
    if (declaration !== "missing" && declaration !== "legacy") throw new Error(declarationIssue(declaration));
  }
  const result = await removeInstructionFile(resolvedInstructionsPath);
  return { instructionsPath: result.filePath, removed: result.removed, syncCommand: "al sync" };
}

export async function doctorAgentLayerInstructions(
  instructionsPath?: string,
  options: AgentLayerInstructionsOptions = {},
): Promise<AgentLayerDoctorReport> {
  const { file: resolvedInstructionsPath, projectDir } = await instructionTarget(instructionsPath, options);
  const projectState = projectDir ? await getAgentLayerProjectState(projectDir) : undefined;
  const isProjectInitialized = !projectState || projectState.missingPaths.length === 0;
  const declaration = projectDir && isProjectInitialized ? await localDeclaration(projectDir) : "legacy";
  const issue = declarationIssue(declaration);
  const configurationIssues = issue ? [issue] : [];
  const fixCommand = isProjectInitialized ? TOKENJUICE_AGENT_LAYER_FIX_COMMAND : TOKENJUICE_AGENT_LAYER_INIT_FIX_COMMAND;
  const existing = await readInstructionFile(resolvedInstructionsPath);
  if (!existing.exists) {
    return {
      instructionsPath: resolvedInstructionsPath,
      ...withProjectState(
        buildInstructionDoctorReportFields({
          status: declaration === "missing" || declaration === "legacy" ? "disabled" : "broken",
          issues: [
            "tokenjuice Agent Layer instructions are not installed",
            ...configurationIssues,
            ...(isProjectInitialized ? [] : [TOKENJUICE_AGENT_LAYER_UNINITIALIZED_ISSUE]),
          ],
          advisory: TOKENJUICE_AGENT_LAYER_ADVISORY,
          fixCommand,
        }),
        projectState,
      ),
    };
  }

  const issues = collectTokenjuiceGuidanceIssues(existing.text, {
    configuredLabel: "Agent Layer instructions",
    additionalRequired: [
      {
        requiredText: TOKENJUICE_AGENT_LAYER_INSTRUCTIONS_MARKER,
        missingIssue: "configured Agent Layer instructions do not look like the tokenjuice instructions",
      },
    ],
    additionalRequiredAfter: [
      {
        requiredText: "al sync",
        missingIssue: "configured Agent Layer instructions are missing sync guidance",
      },
    ],
  });

  const allIssues = [...issues, ...configurationIssues, ...(isProjectInitialized ? [] : [TOKENJUICE_AGENT_LAYER_UNINITIALIZED_ISSUE])];

  return {
    instructionsPath: resolvedInstructionsPath,
    ...withProjectState(
      buildInstructionDoctorReportFields({
        status: instructionDoctorStatusFromIssues(allIssues),
        issues: allIssues,
        advisory: TOKENJUICE_AGENT_LAYER_ADVISORY,
        fixCommand,
      }),
      projectState,
    ),
  };
}
