import { lstat } from "node:fs/promises";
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
} from "../shared/instruction-file.js";
import { installDedicatedInstruction, uninstallDedicatedInstruction } from "../shared/dedicated-instruction.js";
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
    const candidate = await canonicalDirectory(directory);
    if (!relative(candidate, target)) return true;
    if (candidate.toLowerCase() !== target.toLowerCase()) return false;

    // A missing instructions directory retains the caller's spelling. Ask the
    // existing parent whether this volume treats case variants as one name.
    const parent = dirname(directory);
    const normal = await lstat(parent);
    const upper = await lstat(join(dirname(parent), ".AGENT-LAYER"));
    return normal.dev === upper.dev && normal.ino === upper.ino;
  } catch (error) {
    // The requested directory resolved first. Only this additional lookup is optional.
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "ENOTDIR" || code === "ELOOP" || code === "EACCES" || code === "EPERM") return false;
    throw error;
  }
}

async function instructionTarget(
  path: string | undefined,
  options: AgentLayerInstructionsOptions,
): Promise<{ file: string; projects: string[] }> {
  const projectDir = await resolveProjectDir(options);
  const managedDir = join(projectDir, INSTRUCTION_DIR);
  const file = path ?? join(managedDir, INSTRUCTION_NAME);
  const name = basename(file);
  if (!isInstructionName(name)) return { file, projects: [] };

  // Resolve the directory as supplied. A symlink followed by ".." can refer to a different parent.
  const canonical = await canonicalDirectory(dirname(file));
  const projects = new Set<string>();
  for (const dir of new Set([dirname(resolve(file)), managedDir, canonical])) {
    const root = resolve(dir, "..", "..");
    const candidate = join(root, INSTRUCTION_DIR);
    // Spelling narrows the search. The filesystem decides whether the two names coincide.
    if (candidate.toLowerCase() !== dir.toLowerCase() || !await matchesDirectory(candidate, canonical)) continue;
    if (candidate !== managedDir) {
      const { missingPaths, checkedPaths } = await getAgentLayerProjectState(root);
      if (missingPaths.length === checkedPaths.length) continue;
    }
    projects.add(root);
  }

  if (projects.size && name !== INSTRUCTION_NAME) throw new Error("Agent Layer requires the exact filename tokenjuice.md.");
  return { file, projects: [...projects] };
}

async function instructionOrder(projects: string[]) {
  const states = new Set(await Promise.all(projects.map(localDeclaration)));
  if (states.has("directory-issue")) return "directory-issue";
  // A linked 0.x project still requires initialization but imposes no ordering.
  states.delete("legacy");
  if (states.size > 1) return "unreadable";
  return [...states][0] ?? "legacy";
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
  const { file: resolvedInstructionsPath, projects } = await instructionTarget(instructionsPath || undefined, options);
  if (projects.length) {
    for (const project of projects) await assertInitializedAgentLayerProject(project);
    const issue = declarationIssue(await instructionOrder(projects));
    if (issue) throw new Error(issue);
  }
  const result = await installDedicatedInstruction(resolvedInstructionsPath, TOKENJUICE_AGENT_LAYER_INSTRUCTIONS);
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
  const { file: resolvedInstructionsPath, projects } = await instructionTarget(instructionsPath, options);
  if (resolvedInstructionsPath === "") {
    return { instructionsPath: resolvedInstructionsPath, removed: false, syncCommand: "al sync" };
  }
  if (projects.length) {
    if (!await pathExists(resolvedInstructionsPath)) {
      return { instructionsPath: resolvedInstructionsPath, removed: false, syncCommand: "al sync" };
    }
    const declaration = await instructionOrder(projects);
    if (declaration === "ready" || declaration === "invalid") throw new Error(ACTIVE_DECLARATION);
    if (declaration !== "missing" && declaration !== "legacy") throw new Error(declarationIssue(declaration));
  }
  const result = await uninstallDedicatedInstruction(resolvedInstructionsPath, TOKENJUICE_AGENT_LAYER_INSTRUCTIONS);
  return { instructionsPath: result.filePath, removed: result.removed, syncCommand: "al sync" };
}

export async function doctorAgentLayerInstructions(
  instructionsPath?: string,
  options: AgentLayerInstructionsOptions = {},
): Promise<AgentLayerDoctorReport> {
  const { file: resolvedInstructionsPath, projects } = await instructionTarget(instructionsPath, options);
  const states = await Promise.all(projects.map(getAgentLayerProjectState));
  const projectState = states.find((state) => state.missingPaths.length > 0) ?? states[0];
  const isProjectInitialized = !projectState || projectState.missingPaths.length === 0;
  const declaration = isProjectInitialized ? await instructionOrder(projects) : "legacy";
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
