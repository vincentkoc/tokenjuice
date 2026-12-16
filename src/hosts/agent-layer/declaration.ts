import { readdir } from "node:fs/promises";
import { join, posix } from "node:path";

import type { TomlTable, TomlValue } from "smol-toml";

import { readInstructionFile } from "../shared/instruction-file.js";

const MISSING_DECLARATION =
  'Agent Layer 1.x needs [[instructions.local]] in .agent-layer/config.toml with selectors = ["tokenjuice.md"] and a unique nonnegative order. Use the filename only once across local and imported instructions.';

export const ACTIVE_DECLARATION =
  "Remove the tokenjuice.md declaration from .agent-layer/config.toml before uninstalling. Agent Layer cannot sync a declaration that points to a missing file.";

const INVALID_CONFIG =
  "Cannot check the tokenjuice.md declaration. Fix .agent-layer/config.toml with al doctor before changing local instructions.";

type Declaration = "legacy" | "missing" | "invalid" | "unreadable" | "unknown-pin" | "conflicting-file" | "ready";

export function declarationIssue(state: Declaration): string | undefined {
  if (state === "conflicting-file") return "Resolve the conflicting filename in .agent-layer/instructions. Use the exact spelling tokenjuice.md.";
  if (state === "unknown-pin") {
    return "Check .agent-layer/al.version before changing local instructions. Expected a 0.x or 1.x pin such as 1.9.5 or v1.9.5.";
  }
  if (state === "unreadable") return INVALID_CONFIG;
  if (state === "missing" || state === "invalid") return MISSING_DECLARATION;
  return undefined;
}

function isTable(value: TomlValue | undefined): value is TomlTable {
  return !!value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date);
}

function tables(value: TomlValue | undefined): TomlTable[] {
  return Array.isArray(value) ? value.filter(isTable) : [];
}

export const INSTRUCTION_NAME = "tokenjuice.md";

export function isInstructionName(name: string): boolean {
  return name.normalize("NFKC").trim().toLowerCase() === INSTRUCTION_NAME;
}

async function hasConflictingFile(root: string): Promise<boolean> {
  try {
    const names = await readdir(join(root, "instructions"));
    return names.some((name) => name !== INSTRUCTION_NAME && isInstructionName(name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}

function selectsTokenjuiceFile({ selectors }: TomlTable): boolean {
  return Array.isArray(selectors) && selectors.some((selector) =>
    typeof selector === "string" && isInstructionName(posix.basename(selector)),
  );
}

// Agent Layer owns the config and instruction precedence. Only al sync
// validates the whole project. Check the declaration for our file here.
export async function localDeclaration(project: string): Promise<Declaration> {
  const root = join(project, ".agent-layer");
  const pin = (await readInstructionFile(join(root, "al.version"))).text.trim();
  const version = /^v?([01])\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u.exec(pin);
  if (!version) return "unknown-pin";
  if (await hasConflictingFile(root)) return "conflicting-file";
  if (version[1] === "0") return "legacy";

  const config = await readInstructionFile(join(root, "config.toml"));
  if (!config.exists) return "unreadable";
  const { parse } = await import("smol-toml");
  let instructions: TomlValue | undefined;
  try {
    instructions = parse(config.text, { integersAsBigInt: true }).instructions;
  } catch {
    return "unreadable";
  }
  if (!isTable(instructions)) return "missing";
  const locals = tables(instructions.local);
  const matches = locals.filter(selectsTokenjuiceFile);
  const match = matches[0];
  if (!match) return "missing";
  if (matches.length !== 1 || !Array.isArray(match.selectors) || match.selectors.length !== 1 || match.selectors[0] !== INSTRUCTION_NAME) return "invalid";
  if (typeof match.order !== "bigint" || match.order < 0n || match.order > 0x7fff_ffff_ffff_ffffn) return "invalid";
  const imports = tables(instructions.imports);
  const duplicateOrder = [...locals, ...imports].some((block) => block !== match && block.order === match.order);
  return duplicateOrder || imports.some(selectsTokenjuiceFile) ? "invalid" : "ready";
}
