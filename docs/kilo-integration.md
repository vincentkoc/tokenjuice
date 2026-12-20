# Kilo Code integration

Kilo Code support is beta.

`tokenjuice install kilo` writes a workspace rule to
`.kilo/rules/tokenjuice.md` in the current workspace and registers that file in
the project's `kilo.jsonc` `instructions` array. If `.kilo/kilo.jsonc` already
exists, tokenjuice updates that higher-priority project config instead of the
root `kilo.jsonc`. Kilo Code loads project rules from its project config, so
this gives both the VS Code extension and CLI stable guidance for using
tokenjuice when they run terminal commands.

## Install

```bash
tokenjuice install kilo
tokenjuice doctor kilo
tokenjuice uninstall kilo
```

## Behavior

- The rule tells Kilo Code to prefer `tokenjuice wrap -- <command>` for noisy
  terminal commands.
- The rule tells Kilo Code to treat compacted output as authoritative.
- Run `tokenjuice wrap --keep-failures -- <command>` to keep failed
  output and exit status intact while still shortening successful output.
- The only documented escape hatch is `tokenjuice wrap --raw -- <command>`.
- Existing `.kilo/rules/tokenjuice.md`, `kilo.jsonc`, and `.kilo/kilo.jsonc`
  content gets a numbered backup when needed. Unchanged reinstalls skip
  both writes. New installs record which project configs they updated.
  Uninstall restores a replaced rule and removes references only from those
  configs. For an older, unannotated rule, it checks the active config.
- If you edit the installed rule, uninstall leaves it and its config entry
  alone. A changed or missing backup stops
  removal before the config changes. If the rule is missing, review stale
  config references manually. Tokenjuice can only identify the references
  it added while the managed rule is present.
- Use regular files for the rule and project configs. Install and removal
  stop if one is a symlink.
- `KILO_PROJECT_DIR` can override the workspace root for tests and scripted
  installs.

## Check the Kilo CLI

After `pnpm build`, run `node scripts/kilo-e2e.mjs /path/to/kilo` with
Kilo CLI 7.10.0. The fixture uses a disposable Git project, a private home and
a loopback provider. It checks the rule in the model's instructions before
install, while installed and after uninstall. Six fixed Bash calls exercise
a listing, explicit wrapping, raw output, an exact read and two exit-7
commands. Each request must carry the preceding results intact.

This checks CLI discovery and the output of commands supplied by the fixture.
It does not measure how often a model chooses wrapping or cover the IDE
extension.

## Current beta caveat

Kilo Code workspace rules are prompt guidance, not command hooks. This
integration does not intercept or rewrite shell output; it gives Kilo Code a
stable project rule to follow when it decides how to run terminal commands.
