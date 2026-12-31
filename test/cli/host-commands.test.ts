import { mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { findGitRoot } from "../../src/hosts/shared/project-root.js";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  createMemoryWorkspace,
  seedAetherSettings,
  seedAgentLayerProject,
  seedAgentsMeshProject,
} from "../hosts/project-fixtures.js";

// Characterization tests for the per-host install, uninstall, and doctor
// commands. Each target runs in its own throwaway HOME and project directory,
// and the full transcript (exit codes, stdout, stderr) is pinned by snapshot so
// that refactors of the CLI dispatch cannot silently change behavior. Several
// host modules resolve their config paths when they are imported, so the CLI
// is re-imported after the sandbox environment is in place.

const HOST_TARGETS = [
  "adal",
  "aether",
  "agent-init",
  "agent-layer",
  "agentinit",
  "agentlink",
  "agentloom",
  "agents-cli",
  "agents-md",
  "agentsge",
  "agentsmd",
  "agentsmesh",
  "ai-memory-protocol",
  "aictl",
  "aider",
  "aimemoryprotocol",
  "amazon-q",
  "amp",
  "atomcode",
  "ante",
  "antigravity",
  "anywhere-agents",
  "augment",
  "avante",
  "baz",
  "bito",
  "blackbox",
  "blocks",
  "bob",
  "builder",
  "cagent",
  "charlie",
  "claude-code",
  "clawdbot",
  "cline",
  "codeant",
  "codebuddy",
  "codebuff",
  "codegen",
  "codely-cli",
  "coder-agents",
  "coderabbit",
  "coderagents",
  "codex",
  "command-code",
  "commandcode",
  "continue",
  "copilot-agent",
  "copilot-cli",
  "craft-agents",
  "crush",
  "cursor",
  "deepagents",
  "deveco",
  "devin",
  "docker-agent",
  "dockeragent",
  "dot-agents",
  "droid",
  "eca",
  "nanobot",
  "elyra",
  "empryo",
  "firebase-studio",
  "forge-code",
  "forgecode",
  "fx",
  "gemini-cli",
  "gitlab-duo",
  "goose",
  "gptme",
  "greptile",
  "grok-bot",
  "grok-build",
  "grok-cli",
  "grokbot",
  "jean2",
  "jetbrains-ai",
  "jules",
  "junie",
  "kilo",
  "kimi",
  "kiro",
  "knowns",
  "leanctl",
  "local-code",
  "localcode",
  "mcp-agent",
  "mcpagent",
  "mimo-code",
  "miniq",
  "mini-swe-agent",
  "mini-sweagent",
  "mister-morph",
  "mistral-vibe",
  "mistralvibe",
  "muse-code",
  "mux",
  "novakit",
  "ona",
  "open-interpreter",
  "opencode",
  "opencode-v2",
  "openhands",
  "openinterpreter",
  "openwebui",
  "omo",
  "paimon",
  "pi",
  "pi-go",
  "pigo",
  "plandex",
  "qoder",
  "qoder-cli",
  "qoderwork",
  "qodo",
  "qwen-code",
  "qwenwork",
  "replit",
  "replit-agent",
  "roo",
  "rovo",
  "rovo-dev",
  "ruler",
  "shelley",
  "snow-cli",
  "soulforge",
  "stagewise",
  "swe-agent",
  "sweagent",
  "tabby",
  "tabnine",
  "trae",
  "uipath",
  "vscode-copilot",
  "warp",
  "windsurf",
  "zed",
  "zencoder",
  "zcode",
] as const;

const PATH_ENV_KEYS = ["HOME", "USERPROFILE", "XDG_CONFIG_HOME", "XDG_DATA_HOME", "XDG_STATE_HOME", "XDG_CACHE_HOME", "APPDATA", "LOCALAPPDATA", "SNOW_CONFIG_DIR", "PAIMON_CONFIG_HOME", "MISTER_MORPH_FILE_STATE_DIR"];

let savedEnv: NodeJS.ProcessEnv;
let savedCwd: string;
const sandboxes: string[] = [];

beforeAll(() => {
  savedEnv = { ...process.env };
  savedCwd = process.cwd();
});

afterAll(async () => {
  process.chdir(savedCwd);
  replaceEnv(savedEnv);
  await Promise.all(sandboxes.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

// Mutate process.env in place: assigning a new object would detach it from the
// real environment that os.homedir() and child processes read.
function replaceEnv(next: NodeJS.ProcessEnv): void {
  for (const key of Object.keys(process.env)) {
    if (!(key in next)) {
      delete process.env[key];
    }
  }
  Object.assign(process.env, next);
}

async function enterSandbox(): Promise<string> {
  const root = await realpath(await mkdtemp(join(tmpdir(), "tokenjuice-host-cli-")));
  sandboxes.push(root);
  if (await findGitRoot(root)) throw new Error("Refusing host CLI sandbox inside an unrelated Git checkout; use an isolated system temporary directory.");
  const home = join(root, "home");
  const project = join(root, "project");
  const bin = join(root, "bin");
  await Promise.all([mkdir(home), mkdir(project), mkdir(bin)]);

  const env: NodeJS.ProcessEnv = {};
  // Host-specific overrides such as MEMORY_DIR can point at real user files.
  for (const key of ["CI", "NODE_ENV", "SYSTEMROOT", "WINDIR", "TEMP", "TMP", "TMPDIR"]) {
    const value = savedEnv[key];
    if (value !== undefined) env[key] = value;
  }
  for (const key of PATH_ENV_KEYS) {
    env[key] = home;
  }
  env.XDG_CONFIG_HOME = join(home, ".config");
  env.XDG_DATA_HOME = join(home, ".local", "share");
  env.XDG_STATE_HOME = join(home, ".local", "state");
  env.XDG_CACHE_HOME = join(home, ".cache");
  env.PATH = bin;
  env.SHELL = "/bin/sh";
  env.TOKENJUICE_CRAFT_WORKSPACE = project;
  env.NANOBOT_WORKSPACE = project;
  env.TOKENJUICE_ARTIFACT_DIR = join(root, "artifacts");
  replaceEnv(env);
  process.chdir(project);
  return root;
}

function normalize(text: string, root: string): string {
  const launcher = process.argv[1] ?? "<no-launcher>";
  return text
    .split(root).join("<SANDBOX>")
    .split(launcher).join("<LAUNCHER>")
    .split(process.execPath).join("<NODE>")
    .replace(/\d{4}-\d{2}-\d{2}T\d{2}[-:]\d{2}[-:]\d{2}(?:[.-]\d{3})?Z?/g, "<TIMESTAMP>")
    .replace(/\b\d{13}\b/g, "<EPOCH_MS>");
}

type Main = (argv: string[]) => Promise<number>;

async function loadMain(): Promise<Main> {
  vi.resetModules();
  const module = await import("../../src/cli/main.js");
  return module.main;
}

async function run(main: Main, argv: string[], root: string): Promise<string> {
  const chunks: string[] = [];
  const capture = (stream: "stdout" | "stderr") => (chunk: string | Uint8Array) => {
    chunks.push(`[${stream}] ${typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8")}`);
    return true;
  };
  const out = vi.spyOn(process.stdout, "write").mockImplementation(capture("stdout") as typeof process.stdout.write);
  const err = vi.spyOn(process.stderr, "write").mockImplementation(capture("stderr") as typeof process.stderr.write);
  let status: string;
  try {
    status = `exit ${await main(argv)}`;
  } catch (error: unknown) {
    status = `throws ${error instanceof Error ? error.message : String(error)}`;
  } finally {
    out.mockRestore();
    err.mockRestore();
  }
  return normalize(`$ tokenjuice ${argv.join(" ")}\n${chunks.join("")}${status}\n`, root);
}

async function transcript(target: string, initialize?: (project: string) => Promise<unknown>): Promise<string> {
  const root = await enterSandbox();
  if (target === "ante") await writeFile(join(process.cwd(), "AGENTS.md"), "# project rules\n");
  await initialize?.(process.cwd());
  const main = await loadMain();
  const steps = [
    ["doctor", target],
    ["install", target],
    ["doctor", target],
    ["doctor", target, "--format", "json"],
    ["install", target, "--format", "json"],
    ["uninstall", target],
    ["uninstall", target, "--format", "json"],
    ["doctor", target],
  ];
  const parts: string[] = [];
  for (const argv of steps) {
    parts.push(await run(main, argv, root));
  }
  return parts.join("\n");
}

// Empty projects exercise the prerequisite errors for these targets.
const seedMemory = (project: string) => createMemoryWorkspace(join(project, ".memories"));
const initializedProjects = [
  { target: "aether", initialize: seedAetherSettings },
  { target: "agent-layer", initialize: seedAgentLayerProject },
  { target: "agentsmesh", initialize: seedAgentsMeshProject },
  { target: "ai-memory-protocol", initialize: seedMemory },
  { target: "aimemoryprotocol", initialize: seedMemory },
  { target: "copilot-agent", initialize: (project: string) => mkdir(join(project, ".git")) },
];

it.each(initializedProjects)("installs and removes $target in an initialized project", async ({ target, initialize }) => {
  const output = await transcript(target, initialize);
  expect(output.match(/^(?:exit|throws) .*$/gmu)).toEqual(Array(8).fill("exit 0"));
  expect(output.match(/health: \w+/gu)).toEqual(["health: disabled", "health: ok", "health: disabled"]);
  expect(output).toContain('"status": "ok"');
});

// Host config locations are platform-specific, so the pinned transcripts are
// Linux-only (CI runs on ubuntu-latest).
describe.skipIf(process.platform !== "linux")("host CLI commands", () => {
  it("covers every registered host and alias across all lifecycle commands", async () => {
    await enterSandbox();
    vi.resetModules();
    const { installCommands } = await import("../../src/cli/install-commands.js");
    const { uninstallCommands } = await import("../../src/cli/uninstall-commands.js");
    const { doctorCommands } = await import("../../src/cli/doctor-commands.js");
    const targets = [...HOST_TARGETS].sort();
    expect([...installCommands.keys()].sort()).toEqual(targets);
    expect([...uninstallCommands.keys()].sort()).toEqual(targets);
    expect([...doctorCommands.keys()].sort()).toEqual([...targets, "hooks"].sort());
  });

  it.each(HOST_TARGETS)("install, doctor, and uninstall %s", async (target) => {
    expect(await transcript(target)).toMatchSnapshot();
  });

  it("lists available installs and aliases while keeping retired hooks discoverable for cleanup", async () => {
    const root = await enterSandbox();
    const main = await loadMain();
    const help = await run(main, ["--help"], root);
    const { installCommands } = await import("../../src/cli/install-commands.js");
    const { uninstallCommands } = await import("../../src/cli/uninstall-commands.js");
    const { doctorCommands } = await import("../../src/cli/doctor-commands.js");
    const retired = new Set(["command-code", "commandcode", "grok-cli", "kimi", "mux", "openhands"]);
    const listedNames = (action: string) => help.split("\n")
      .filter((line) => line.startsWith(`  tokenjuice ${action} `))
      .flatMap((line) => [line.trim().split(/\s+/u)[2], ...(line.match(/\(aliases: (.+)\)$/u)?.[1]?.split(", ") ?? [])])
      .sort();
    expect(listedNames("install")).toEqual([...installCommands.keys()].filter((name) => !retired.has(name)).sort());
    expect(listedNames("uninstall")).toEqual([...uninstallCommands.keys()].sort());
    expect(help).toContain(`doctor [file|${[...doctorCommands.keys()].sort().join("|")}]`);
    expect(help).toContain("install empryo [--local] (aliases: soulforge)");
    expect(help).toContain("install codex [--local] [--no-omit]");
    expect(help).toContain("install pi [--local] [--skip-command <name>]");
    expect(help).toContain("uninstall craft-agents <workspace-dir>");
    expect(help).not.toContain("uninstall qoder-cli [--local]");
  });

  it("rejects unknown or missing targets", async () => {
    const root = await enterSandbox();
    const main = await loadMain();
    const parts: string[] = [];
    for (const command of ["install", "uninstall"]) {
      parts.push(await run(main, [command, "not-a-host"], root));
      parts.push(await run(main, [command], root));
    }
    // doctor treats an unknown positional as an artifact file to analyze.
    parts.push(await run(main, ["doctor", "not-a-host"], root));
    expect(parts.join("\n")).toMatchSnapshot();
  });

  it("reports hook health across hosts", async () => {
    const root = await enterSandbox();
    const main = await loadMain();
    expect(await run(main, ["doctor", "hooks"], root)).toMatchSnapshot();
  });

  it("reports inherited Ante guidance without aborting aggregate hook health", async () => {
    const root = await enterSandbox();
    await mkdir(join(process.cwd(), ".git"));
    const path = join(root, "AGENTS.md");
    await writeFile(path, "# shared rules\n");
    const { installAnteInstructions } = await import("../../src/hosts/ante/index.js");
    await installAnteInstructions(path);
    const main = await loadMain();
    let output = "";
    const capture = vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
      output += String(chunk);
      return true;
    });
    let status: number;
    try {
      status = await main(["doctor", "hooks", "--format", "json"]);
    } finally {
      capture.mockRestore();
    }
    expect(status).toBe(0);
    expect(JSON.parse(output)).toMatchObject({ integrations: { ante: { instructionsPath: path, status: "warn" } } });
  });

  it("refuses a host CLI sandbox that inherits an unrelated Git root", async () => {
    const root = await enterSandbox();
    await mkdir(join(root, ".git"));
    const env = { ...process.env };
    for (const key of ["TMPDIR", "TMP", "TEMP"]) process.env[key] = root;
    try {
      await expect(enterSandbox()).rejects.toThrow("Refusing host CLI sandbox inside an unrelated Git checkout");
    } finally {
      replaceEnv(env);
    }
  });
});
