# AGENTS.md integration

Generic AGENTS.md support is beta.

`tokenjuice install agents-md` inserts a marker-delimited block into `AGENTS.md`
in the current git/project root. The block gives any agent that reads AGENTS.md
the same terminal-output guidance tokenjuice installs for host-specific
instruction integrations.

## commands

```bash
tokenjuice install agents-md
tokenjuice doctor agents-md
tokenjuice uninstall agents-md
```

## behavior

- The block keeps agent command execution unchanged.
- It is guidance-only; the active coding agent still owns tools, approvals, and output handling.
- The block tells agents to use `tokenjuice wrap -- <command>` for noisy terminal commands.
- `tokenjuice wrap --keep-failures -- <command>` preserves unsuccessful output up to the capture limit.
- `tokenjuice wrap --raw -- <command>` remains the escape hatch when exact bytes are required.
- The block intentionally does not suggest `tokenjuice wrap --full`.
- Host-specific tokenjuice AGENTS.md blocks can coexist with the generic block because each integration uses distinct markers.

The [Codex CLI fixture](../scripts/codex-e2e.mjs) checks the first model request
before installation, after installation and after removal on macOS with
Codex CLI 0.178.0. It verifies all three commands alongside the existing
project instruction. A scripted model chooses the test commands, so this
checks delivery of the guidance without measuring model adherence.

## path override

Set `AGENTS_MD_PROJECT_DIR` to install or inspect AGENTS.md guidance for another
workspace:

```bash
AGENTS_MD_PROJECT_DIR=/path/to/repo tokenjuice install agents-md
```
