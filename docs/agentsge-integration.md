# agents.ge integration

agents.ge support is beta.

`tokenjuice install agentsge` writes `.agents/rules/tokenjuice-agentsge.md`
in the current workspace. Initialize the project with `agents init` if it does
not yet have an `.agents/` directory. Run `agents sync` to refresh the instructions
that point agents to the rules directory.

When install replaces a project file, it records the specific backup in
the generated instructions. Uninstall restores that copy if both files
are unchanged. It leaves local edits and unrelated files in place. A
missing or modified backup stops restoration.

## Install

```bash
tokenjuice install agentsge
agents sync
tokenjuice doctor agentsge
```

## Behavior

- The source rule asks agents that read it to prefer
  `tokenjuice wrap -- <command>` for terminal commands likely to produce long
  output.
- The source rule tells downstream agents to treat compacted output as
  authoritative.
- The only documented escape hatch is `tokenjuice wrap --raw -- <command>`.
- Existing `.agents/rules/tokenjuice-agentsge.md` content is backed up before
  install.
- The file name is host-specific so it can coexist with other `.agents/rules/`
  integrations.

## Current beta caveat

agents.ge is a project-memory and sync layer, not a command runtime. This
integration does not intercept shell output; it adds a tokenjuice source rule
that agents.ge can propagate to the agent entrypoints it manages.

## What reaches the agent

With the npm package `agentsge@0.2.1` (CLI banner `0.2.0`), `agents sync` writes
pointers in `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` and `.cursorrules`. They tell
agents to read `.agents/rules/`. The commands live only in the rule file.
Check that your agent reads that directory before relying on the guidance.

The [sync fixture](../scripts/rule-sync-e2e.mjs) checks those pointers and the
source rule before installation, after installation and after removal.
