# nanobot integration

`tokenjuice install nanobot` installs a guidance skill at
`<workspace>/skills/tokenjuice/SKILL.md`, matching nanobot's
[native SkillsLoader](https://github.com/HKUDS/nanobot/blob/main/nanobot/agent/skills.py).

```sh
tokenjuice install nanobot
tokenjuice doctor nanobot
tokenjuice uninstall nanobot
```

The default workspace is `~/.nanobot/workspace`. Initialize it with nanobot first.
For a custom workspace, set `NANOBOT_WORKSPACE=/path/to/workspace` for each command,
matching nanobot's `agents.defaults.workspace` configuration. This is a tokenjuice
override: nanobot itself does not read this variable. The library accepts
`{ workspaceDir }`. Tokenjuice does not inspect or change nanobot configuration,
and does not infer the active workspace of a running process.

Installation is idempotent. A custom skill at this path is backed up and restored
on uninstall if the installed skill is unchanged. Uninstall keeps local edits
and stops if the recorded backup is missing. Symlinked skills or workspace
directories are rejected. Other skills and nanobot configuration are preserved.

The skill asks nanobot to invoke `tokenjuice wrap -- <command>` for noisy shell
commands. It also explains `--keep-failures` and `--raw`. The model chooses
whether to follow that guidance. Tokenjuice does not intercept commands.

## When the skill loads but exec cannot find Tokenjuice

nanobot 0.5.1 can give shell commands a different PATH from the one that
launched the CLI. Ask its `exec` tool to run `tokenjuice --version`. If that
fails, add the directories containing Tokenjuice and Node to
`tools.exec.pathPrepend` in the active nanobot configuration. On macOS and
Linux, use a colon between directories.

```json
{
  "tools": {
    "exec": {
      "pathPrepend": "/path/to/tokenjuice/bin:/path/to/node/bin"
    }
  }
}
```

Use paths visible inside the execution environment. Preserve any existing
entries and restart nanobot after the change.

## Check native discovery and output

Build Tokenjuice, install `nanobot-ai==0.5.1` in a separate Python environment,
then run the [native fixture](../scripts/nanobot-e2e.mjs).

```sh
pnpm build
node scripts/nanobot-e2e.mjs /path/to/venv/bin/nanobot
```

Three isolated CLI sessions check the skill catalog before installation,
after installation and after removal. A loopback provider requests the skill
through `read_file`, then calls `exec`. The next model request must contain a
shorter listing, an exact read, a complete raw listing or the failing command's
stderr and exit status, as appropriate. This verifies the scripted choices
and output delivery. It cannot predict whether a live model will use the skill.
