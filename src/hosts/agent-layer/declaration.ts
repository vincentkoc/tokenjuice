import { join } from "node:path";

import type { TomlTable, TomlValue } from "smol-toml";

import { readInstructionFile } from "../shared/instruction-file.js";

const MISSING_DECLARATION =
  'Agent Layer 1.x needs [[instructions.local]] in .agent-layer/config.toml with selectors = ["tokenjuice.md"] and a unique nonnegative order. Choose the order before installing.';

export const ACTIVE_DECLARATION =
  "Remove the tokenjuice.md declaration from .agent-layer/config.toml before uninstalling. Agent Layer cannot sync a declaration that points to a missing file.";

const INVALID_CONFIG =
  "Cannot check the tokenjuice.md declaration. Fix .agent-layer/config.toml with al doctor before changing local instructions.";

type Declaration = "legacy" | "missing" | "invalid" | "unreadable" | "unknown-pin" | "ready";

export function declarationIssue(state: Declaration): string | undefined {
  if (state === "unknown-pin") {
    return "Check .agent-layer/al.version before changing local instructions. Expected a pin such as 1.9.5 or v1.9.5.";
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

// Agent Layer owns the config and instruction precedence. Only al sync
// validates the whole project. Check the declaration for our file here.
export async function localDeclaration(project: string): Promise<Declaration> {
  const root = join(project, ".agent-layer");
  const pin = (await readInstructionFile(join(root, "al.version"))).text.trim();
  const version = /^v?(0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u.exec(pin);
  if (!version) return "unknown-pin";
  if (version[1] === "0") return "legacy";

  const config = await readInstructionFile(join(root, "config.toml"));
  const { parse } = await import("smol-toml");
  let instructions: TomlValue | undefined;
  try {
    instructions = parse(config.text, { integersAsBigInt: true }).instructions;
  } catch {
    return "unreadable";
  }
  if (!isTable(instructions)) return "missing";
  const locals = tables(instructions.local);
  const matches = locals.filter(({ selectors }) => Array.isArray(selectors) && selectors.includes("tokenjuice.md"));
  const match = matches[0];
  if (!match) return "missing";
  if (matches.length !== 1 || !Array.isArray(match.selectors) || match.selectors.length !== 1) return "invalid";
  if (typeof match.order !== "bigint" || match.order < 0n || match.order > 0x7fff_ffff_ffff_ffffn) return "invalid";
  const conflict = [...locals, ...tables(instructions.imports)].some((block) => block !== match && block.order === match.order);
  return conflict ? "invalid" : "ready";
}
