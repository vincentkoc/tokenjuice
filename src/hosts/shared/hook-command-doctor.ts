import { realpath, stat } from "node:fs/promises";
import { dirname, isAbsolute, join, sep } from "node:path";

import packageJson from "../../../package.json" with { type: "json" };
import { readBoundedTextFile } from "../../core/bounded-text-file.js";
import type { InstructionDoctorReportFields, PathDoctorReport } from "./instruction-doctor.js";
import { extractWrapLauncher } from "./hook-command.js";

import {
  findMissingHookCommandPaths,
  isExecutableFile,
  type ParsedTokenjuiceHookCommand,
  parseTokenjuiceHookCommand,
} from "./host-command.js";

export type HookCommandRuntimeMismatch = {
  configuredPath: string;
  expectedPath: string;
};

export type HookCommandPackageVersionMismatch = {
  launcherPath: string;
  resolvedPath: string;
  resolvedVersion: string;
  expectedVersion: string;
};

export type HookCommandInspection = {
  checkedPaths: string[];
  missingPaths: string[];
  nonExecutablePaths: string[];
  runtimePath?: string;
  runtimeMismatch?: HookCommandRuntimeMismatch;
  packageVersionMismatch?: HookCommandPackageVersionMismatch;
  wrapPackageVersionMismatch?: HookCommandPackageVersionMismatch;
};

export type HookCommandDoctorFields = Omit<InstructionDoctorReportFields, "status"> & {
  status: InstructionDoctorReportFields["status"] | "warn";
  expectedCommand: string;
  detectedCommand?: string;
};

export type HookCommandDoctorReport<PathKey extends string> = PathDoctorReport<PathKey> & Pick<HookCommandDoctorFields, "expectedCommand" | "detectedCommand">;

export function extractHomebrewCellarVersion(path: string): string | undefined {
  const normalized = path.replace(/\\/gu, "/");
  return normalized.match(/\/Cellar\/tokenjuice\/([^/]+)\//u)?.[1];
}

async function readTokenjuicePackageVersion(resolvedPath: string): Promise<string | undefined> {
  if (!resolvedPath.endsWith(`${sep}dist${sep}cli${sep}main.js`) || !(await stat(resolvedPath)).isFile()) {
    return undefined;
  }
  const path = join(dirname(resolvedPath), "..", "..", "package.json");
  const text = await readBoundedTextFile(path, 64 * 1024, { regularFileOnly: true });
  if (!text) return undefined;
  const manifest = JSON.parse(text) as { name?: unknown; version?: unknown } | null;
  if (manifest?.name !== "tokenjuice" || typeof manifest.version !== "string") return undefined;
  const version = manifest.version;
  return version.length <= 128 && /^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?(?:\+[a-zA-Z0-9.-]+)?$/u.test(version) ? version : undefined;
}

async function inspectLauncherVersion(
  launcherPath: string | undefined,
  expectedVersion: string | undefined,
): Promise<HookCommandPackageVersionMismatch | undefined> {
  // The host resolves bare commands on its own PATH, possibly on a cloud worker.
  if (!launcherPath || !expectedVersion || !/[/\\]/u.test(launcherPath)) return undefined;
  try {
    const resolvedPath = await realpath(launcherPath);
    const resolvedVersion = extractHomebrewCellarVersion(resolvedPath)
      ?? (isAbsolute(launcherPath) ? await readTokenjuicePackageVersion(resolvedPath) : undefined);
    if (resolvedVersion && resolvedVersion !== expectedVersion) {
      return { launcherPath, resolvedPath, resolvedVersion, expectedVersion };
    }
  } catch {
    // A custom launcher or an unreadable manifest cannot establish a version mismatch.
  }
  return undefined;
}

export function hasHomebrewTokenjuicePin(command: string): boolean {
  const { argv, launcherPath } = parseTokenjuiceHookCommand(command);
  const wrapLauncher = extractWrapLauncher(argv);
  return [launcherPath, wrapLauncher].some((path) => path && extractHomebrewCellarVersion(path));
}

async function pathsResolveToSameFile(left: string, right: string): Promise<boolean> {
  if (left === right) {
    return true;
  }
  try {
    return await realpath(left) === await realpath(right);
  } catch {
    return false;
  }
}

async function isNodeInvokedJavaScriptLauncher(
  path: string,
  parsed: ParsedTokenjuiceHookCommand,
  wrapLauncher: string | undefined,
): Promise<boolean> {
  // The wrapper invokes a .js argument with Node. It executes a stable symlink directly.
  if (path === wrapLauncher) {
    if (path === parsed.argv[0] || !path.endsWith(".js")) return false;
  } else if (!parsed.runtimePath || path !== parsed.launcherPath) {
    return false;
  }
  try {
    return (await stat(path)).isFile()
      && (path.endsWith(".js") || (await realpath(path)).endsWith(".js"));
  } catch {
    return false;
  }
}

export async function inspectTokenjuiceHookCommand(options: {
  command: string;
  expectedNodePath?: string;
  expectedPackageVersion?: string;
  platform?: NodeJS.Platform;
}): Promise<HookCommandInspection> {
  const parsed = parseTokenjuiceHookCommand(options.command, options.platform);
  const wrapLauncher = extractWrapLauncher(parsed.argv);
  const missingPaths = await findMissingHookCommandPaths(options.command, options.platform);
  const nonExecutablePaths: string[] = [];

  for (const path of parsed.checkedPaths) {
    if (
      missingPaths.includes(path)
      || await isNodeInvokedJavaScriptLauncher(path, parsed, wrapLauncher)
    ) {
      continue;
    }
    if (!(await isExecutableFile(path))) {
      nonExecutablePaths.push(path);
    }
  }

  let runtimeMismatch: HookCommandRuntimeMismatch | undefined;
  if (
    parsed.runtimePath
    && options.expectedNodePath
    && isAbsolute(parsed.runtimePath)
    && !(await pathsResolveToSameFile(parsed.runtimePath, options.expectedNodePath))
  ) {
    runtimeMismatch = {
      configuredPath: parsed.runtimePath,
      expectedPath: options.expectedNodePath,
    };
  }

  const packageVersionMismatch = await inspectLauncherVersion(parsed.launcherPath, options.expectedPackageVersion);
  const wrapPackageVersionMismatch = wrapLauncher === parsed.launcherPath
    ? undefined
    : await inspectLauncherVersion(wrapLauncher, options.expectedPackageVersion);

  return {
    checkedPaths: parsed.checkedPaths,
    missingPaths,
    nonExecutablePaths,
    ...(parsed.runtimePath ? { runtimePath: parsed.runtimePath } : {}),
    ...(runtimeMismatch ? { runtimeMismatch } : {}),
    ...(packageVersionMismatch ? { packageVersionMismatch } : {}),
    ...(wrapPackageVersionMismatch ? { wrapPackageVersionMismatch } : {}),
  };
}

export async function inspectInstalledHookCommand(command: string, host: string) {
  const inspection = await inspectTokenjuiceHookCommand({ command, expectedPackageVersion: packageJson.version });
  const { checkedPaths } = inspection;
  const missingPaths = checkedPaths.filter((path) =>
    inspection.missingPaths.includes(path) || inspection.nonExecutablePaths.includes(path)
  );
  const issues: string[] = [];
  for (const [role, mismatch] of [
    ["hook", inspection.packageVersionMismatch],
    ["wrap", inspection.wrapPackageVersionMismatch],
  ] as const) {
    if (mismatch) {
      issues.push(
        `configured ${host} ${role} launcher resolves to tokenjuice ${mismatch.resolvedVersion}, but this tokenjuice is ${mismatch.expectedVersion}`,
      );
    }
  }
  return { checkedPaths, missingPaths, issues };
}

export async function buildHookCommandDoctorFields(options: {
  expectedCommand: string;
  detectedCommand: string | undefined;
  disabledIssue: string;
  hostLabel: string;
  advisory: string;
  fixCommand: string;
}): Promise<HookCommandDoctorFields> {
  if (!options.detectedCommand) {
    return {
      status: "disabled",
      issues: [options.disabledIssue],
      advisories: [options.advisory],
      fixCommand: options.fixCommand,
      expectedCommand: options.expectedCommand,
      checkedPaths: [],
      missingPaths: [],
    };
  }

  const { checkedPaths, missingPaths, issues: versionIssues } = await inspectInstalledHookCommand(options.detectedCommand, options.hostLabel);
  const issues: string[] = [];
  if (options.detectedCommand !== options.expectedCommand) {
    issues.push(`configured ${options.hostLabel} hook command does not match the current recommended command`);
  }
  if (missingPaths.length > 0) {
    issues.push(`configured ${options.hostLabel} hook points at missing path${missingPaths.length === 1 ? "" : "s"}`);
  }

  return {
    status: issues.length > 0 ? "broken" : versionIssues.length > 0 ? "warn" : "ok",
    issues: [...issues, ...versionIssues],
    advisories: [options.advisory],
    fixCommand: options.fixCommand,
    expectedCommand: options.expectedCommand,
    detectedCommand: options.detectedCommand,
    checkedPaths,
    missingPaths,
  };
}
