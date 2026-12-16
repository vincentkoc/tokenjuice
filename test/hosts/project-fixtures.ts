import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export async function seedAetherSettings(projectDir: string): Promise<string> {
  const settingsPath = join(projectDir, ".aether", "settings.json");
  await mkdir(join(projectDir, ".aether"), { recursive: true });
  await writeFile(
    settingsPath,
    `${JSON.stringify({
      agents: [
        { name: "Build", prompts: [".aether/BUILD.md", "AGENTS.md"] },
        { name: "Fast" },
      ],
    }, null, 2)}\n`,
    "utf8",
  );
  return settingsPath;
}

export async function seedAgentLayerProject(projectDir: string): Promise<void> {
  await mkdir(join(projectDir, ".agent-layer"), { recursive: true });
  await writeFile(join(projectDir, ".agent-layer", "config.toml"), "# Agent Layer test config\n", "utf8");
  await writeFile(join(projectDir, ".agent-layer", "al.version"), "0.9.1\n", "utf8");
}

export async function seedAgentsMeshProject(projectDir: string): Promise<void> {
  await mkdir(join(projectDir, ".agentsmesh", "rules"), { recursive: true });
  await writeFile(join(projectDir, "agentsmesh.yaml"), "version: 1\ntargets: [codex-cli]\n", "utf8");
  await writeFile(join(projectDir, ".agentsmesh", "rules", "_root.md"), "# Project rules\n", "utf8");
}

export async function createMemoryWorkspace(memoryDir: string): Promise<void> {
  await mkdir(join(memoryDir, "memory"), { recursive: true });
  await writeFile(
    join(memoryDir, "conf.py"),
    [
      'extensions = ["sphinx_needs"]',
      'needs_types = [{"directive": "pref", "title": "Preference", "prefix": "PREF_"}]',
      'needs_extra_options = ["source", "confidence", "scope", "created_at", "review_after"]',
      "needs_build_json = True",
      "",
    ].join("\n"),
    "utf8",
  );
  await writeFile(join(memoryDir, "index.rst"), "Test\n====\n\n.. toctree::\n\n   memory/index\n", "utf8");
  await writeFile(join(memoryDir, "memory", "index.rst"), "Memory\n======\n\n.. toctree::\n\n   preferences\n", "utf8");
}
