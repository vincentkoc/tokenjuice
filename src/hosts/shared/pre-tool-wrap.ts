/**
 * Helpers shared by PreToolUse "wrap" hosts (cursor, codebuddy).
 *
 * These hosts intercept a host-level Bash/Shell tool call, wrap its command
 * line with `tokenjuice wrap -- <host-shell> -lc '<original>'`, and return a
 * host-shaped response so the agent's tool output flows through tokenjuice's
 * compaction path.
 *
 * The wire-format response (`updated_input` vs. `hookSpecificOutput`) is
 * host-specific and stays in the per-host module. Everything else — resolving
 * the installed tokenjuice launcher, picking a host shell, quoting the
 * wrapped command, detecting already-wrapped commands — is host-agnostic and
 * lives here.
 */

import { delimiter, isAbsolute, join, resolve } from "node:path";

import { isCompoundShellCommand, isSetupWrapperSegment, stripLeadingCdPrefix, tokenizeCommand } from "../../core/command.js";
import { resolveCommandFromPath, isExecutableFile } from "./host-command.js";

import {
  isNodeExecutablePath,
  isTokenjuiceExecutablePath,
  parseShellWords,
  posixShellQuote,
  shellQuote,
} from "./hook-command.js";

type WrapLauncherOptions = {
  /** When true, bypass the `PATH` lookup for an installed tokenjuice binary and route through the caller's build. */
  local?: boolean;
  /** Override the binary/entrypoint path. Defaults to `process.argv[1]`. */
  binaryPath?: string;
  /** Override the node executable used when dispatching a `.js` entrypoint. Defaults to `process.execPath`. */
  nodePath?: string;
};

export type BuildWrapLauncherHookCommandOptions = WrapLauncherOptions & {
  /** Host-specific CLI subcommand name, e.g. `"cursor-pre-tool-use"` or `"codebuddy-pre-tool-use"`. */
  subcommand: string;
  /** Error context used when `binaryPath` cannot be resolved. */
  hostName: string;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const SHELL_ONLY_COMMANDS = new Set([
  "!", "-", ".", ":", "[", "[[", "alias", "autoload", "bg", "bind", "bindkey", "break", "builtin", "bye",
  "caller", "case", "cd", "chdir", "command", "compadd", "comparguments", "compcall", "compctl", "compdescribe",
  "compfiles", "compgen", "compgroups", "complete", "compquote", "compset", "comptags", "comptry", "compvalues",
  "continue", "coproc", "declare", "dirs", "disable", "disown", "do", "done", "echo", "echotc", "echoti",
  "emulate", "enable", "eval", "exec", "exit", "export", "false", "fc", "fg", "fi", "float", "for",
  "function", "functions", "getln", "getopts", "hash", "help", "history", "if", "integer", "jobs", "kill",
  "let", "limit", "local", "log", "logout", "nocorrect", "noglob", "popd", "print", "printf", "private",
  "pushd", "pushln", "pwd", "r", "read", "readonly", "rehash", "repeat", "return", "sched", "select",
  "set", "setopt", "shift", "shopt", "source", "suspend", "test", "then", "time", "times", "trap", "true",
  "ttyctl", "type", "typeset", "ulimit", "umask", "unalias", "unfunction", "unhash", "unlimit", "unset",
  "unsetopt", "until", "vared", "wait", "whence", "where", "which", "while", "zcompile", "zformat", "zle",
  "zmodload", "zparseopts", "zregexparse", "zstyle",
]);

/** Prefix only simple external commands so expansion remains in the host shell. */
export async function buildDirectWrappedCommand(params: {
  wrapLauncher: string;
  command: string;
  source: string;
  nodePath?: string;
  cwd?: string;
  platform?: NodeJS.Platform;
}): Promise<string | undefined> {
  if ((params.platform ?? process.platform) === "win32") return undefined;
  const command = params.command;
  if (isCompoundShellCommand(command) || /[\n\r&<>(){}]/u.test(command)) return undefined;
  const argv = tokenizeCommand(command);
  const first = argv[0]?.split("/").pop();
  if (!first || first.startsWith("#") || /^[A-Za-z_][A-Za-z0-9_]*=/u.test(first) || isSetupWrapperSegment(argv, command)) return undefined;
  if (SHELL_ONLY_COMMANDS.has(first)) return undefined;
  const executable = argv[0]!;
  const executablePath = executable.includes("/")
    ? resolve(params.cwd ?? process.cwd(), executable)
    : await resolveCommandFromPath(executable, params.cwd);
  if (!executablePath || !await isExecutableFile(executablePath)) return undefined;
  const launcher = params.wrapLauncher.endsWith(".js")
    ? `${posixShellQuote(params.nodePath ?? process.execPath)} ${posixShellQuote(params.wrapLauncher)}`
    : posixShellQuote(params.wrapLauncher);
  return `${launcher} wrap --keep-failures --source ${posixShellQuote(params.source)} -- ${command}`;
}

export { isExecutableFile, pathExists } from "./host-command.js";

/**
 * Walk `PATH` and return the first executable `tokenjuice` (or Windows
 * variant) found. Empty segments and missing entries are skipped.
 */
export async function resolveInstalledTokenjuicePath(): Promise<string | undefined> {
  return resolveCommandFromPath("tokenjuice");
}

/**
 * Resolve a single shell candidate string to an executable path. Accepts
 * either an absolute path (checked directly) or a bare name (walked against
 * `PATH`). Returns `undefined` when the candidate is unusable.
 */
export async function resolveShellPath(shell: string): Promise<string | undefined> {
  const trimmed = shell.trim();
  if (!trimmed) {
    return undefined;
  }
  if (trimmed.includes("/") || trimmed.includes("\\")) {
    return await isExecutableFile(trimmed) ? trimmed : undefined;
  }

  const pathValue = process.env.PATH;
  if (!pathValue) {
    return undefined;
  }
  for (const segment of pathValue.split(delimiter)) {
    if (!segment) {
      continue;
    }
    const candidatePath = join(segment, trimmed);
    if (await isExecutableFile(candidatePath)) {
      return candidatePath;
    }
  }
  return undefined;
}

/**
 * Try each candidate in order and return the first one that resolves. Callers
 * pass the host-specific ordering (e.g. for codebuddy:
 * `[tool_input.shell, TOKENJUICE_CODEBUDDY_SHELL, SHELL, "bash", "sh"]`).
 *
 * `undefined` / empty / whitespace-only candidates are skipped silently so
 * callers can pass the raw env-var values without filtering first.
 */
export async function resolveHostShell(candidates: (string | undefined)[]): Promise<string | undefined> {
  const usable = candidates.filter(
    (candidate): candidate is string => typeof candidate === "string" && candidate.trim().length > 0,
  );
  for (const candidate of usable) {
    const resolved = await resolveShellPath(candidate);
    if (resolved) {
      return resolved;
    }
  }
  return undefined;
}

/**
 * Build the command stored in a PreToolUse hook entry, shaped like:
 *
 *     <launcher-command> <subcommand> --wrap-launcher <launcher>
 *
 * Where `<launcher-command>` is either the launcher executable itself or
 * `<node-path> <launcher-js-path>` when the launcher points at a `.js`
 * entrypoint (so cursor/codebuddy can invoke a repo-local build without
 * chmod'ing the script).
 */
export async function buildWrapLauncherHookCommand(
  options: BuildWrapLauncherHookCommandOptions,
): Promise<string> {
  const rawBinaryPath = options.binaryPath ?? process.argv[1];
  const binaryPath = rawBinaryPath && !isAbsolute(rawBinaryPath) ? resolve(rawBinaryPath) : rawBinaryPath;
  const nodePath = options.nodePath ?? process.execPath;
  if (!binaryPath) {
    throw new Error(`unable to resolve tokenjuice binary path for ${options.hostName} install`);
  }

  let launcher = binaryPath;
  if (!options.local) {
    const installedBinaryPath = await resolveInstalledTokenjuicePath();
    launcher = installedBinaryPath ?? binaryPath;
  }
  const launcherCommand = launcher.endsWith(".js")
    ? `${shellQuote(nodePath)} ${shellQuote(launcher)}`
    : shellQuote(launcher);

  return `${launcherCommand} ${options.subcommand} --wrap-launcher ${shellQuote(launcher)}`;
}

/**
 * Build the command the host should ask the agent to run — the original
 * command routed through `tokenjuice wrap` and the selected host shell:
 *
 *     <launcher-command> wrap --keep-failures -- <shell-path> -lc '<original>'
 *
 * `wrapLauncher` comes from the PreToolUse hook's `--wrap-launcher` argv so
 * the dispatched binary matches the one the host installed. Automatic wrappers
 * preserve failed stdout/stderr; only successful output is eligible for reduction.
 */
export function buildWrappedCommand(params: {
  wrapLauncher: string;
  shellPath: string;
  command: string;
  source?: string;
  nodePath?: string;
  /** Preserve hosts that execute a non-login shell instead of loading a profile. */
  loginShell?: boolean;
}): string {
  const nodePath = params.nodePath ?? process.execPath;
  const launcherCommand = params.wrapLauncher.endsWith(".js")
    ? `${posixShellQuote(nodePath)} ${posixShellQuote(params.wrapLauncher)}`
    : posixShellQuote(params.wrapLauncher);
  const sourceArgs = params.source ? ` --source ${posixShellQuote(params.source)}` : "";
  return `${launcherCommand} wrap --keep-failures${sourceArgs} -- ${posixShellQuote(params.shellPath)} ${params.loginShell === false ? "-c" : "-lc"} ${posixShellQuote(params.command)}`;
}

/**
 * Detect whether a command has already been wrapped by tokenjuice. Matches
 * three shapes:
 *
 *   `tokenjuice wrap ...`                     — bare executable on PATH
 *   `/abs/path/to/tokenjuice wrap ...`        — absolute launcher (pnpm link,
 *                                               homebrew, etc.)
 *   `node /some/dist/cli/main.js wrap ...`    — node-dispatched local build
 *
 * Avoids double-wrapping when a tool call is already routed through tokenjuice
 * (e.g. the user invoked `tokenjuice wrap --raw -- <cmd>` explicitly).
 */
export function commandAlreadyWrapped(command: string, platform: NodeJS.Platform = "linux"): boolean {
  // Most adapters use POSIX shells even on Windows; native PowerShell callers
  // select Windows parsing to preserve backslashes in executable paths.
  const argv = parseShellWords(stripLeadingCdPrefix(command), platform);
  if (argv.length < 2) {
    return false;
  }

  const first = argv[0];
  const second = argv[1];

  if (typeof first === "string" && isTokenjuiceExecutablePath(first) && second === "wrap") {
    return true;
  }

  if (
    typeof first === "string"
    && isNodeExecutablePath(first)
    && typeof second === "string"
    && second.endsWith(".js")
    && argv[2] === "wrap"
  ) {
    return true;
  }
  return false;
}
