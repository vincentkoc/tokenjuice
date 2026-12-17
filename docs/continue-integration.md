# Continue integration

Continue support is beta.

`tokenjuice install continue` writes a workspace rule to
`.continue/rules/tokenjuice.md`. Continue automatically loads local workspace
rules in Agent, Chat, and Edit modes, so this gives the agent stable guidance for
using tokenjuice when it chooses to run terminal commands.

## Install

```bash
tokenjuice install continue
tokenjuice doctor continue
```

## Behavior

- The rule tells Continue to prefer `tokenjuice wrap -- <command>` for terminal
  commands likely to produce long output.
- The rule tells Continue to treat compacted output as authoritative.
- The only documented escape hatch is `tokenjuice wrap --raw -- <command>`.
- Existing `.continue/rules/tokenjuice.md` content is backed up before install.
  Uninstall restores that exact backup if the generated file is unchanged.
  Leave the recorded backup in place. If it changes or goes missing, restore
  it before retrying. Uninstall leaves edited or unrelated files alone.

## Check the CLI

Continue CLI 1.5.47 loads the [workspace rule](https://docs.continue.dev/customize/deep-dives/rules)
into the model request. The model still chooses which commands to wrap. For the
same failing command with and without `--keep-failures`, Continue reports the
exit code and stderr in the next request. It leaves stdout out of that error.

With `@continuedev/cli@1.5.47` installed, run the fixture on macOS or Linux.

```sh
pnpm build
node scripts/continue-e2e.mjs "$(command -v cn)"
```

The fixture runs [`cn`](https://docs.continue.dev/cli/quickstart) with
`--auto` in a disposable Git project. A local scripted model requests fixed
commands. The fixture compares a direct listing, its compacted form, a raw
listing, a read with CRLF line endings and both failing commands. It verifies
that uninstall removes the guidance and leaves another workspace rule active.
Editor sessions and model adherence remain unverified.
