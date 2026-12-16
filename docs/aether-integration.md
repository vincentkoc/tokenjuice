# Aether integration

`tokenjuice install aether` writes `.aether/tokenjuice.md` and registers that
file as a prompt source in `.aether/settings.json`. The project needs an
Aether settings file before install.

```sh
tokenjuice install aether
tokenjuice doctor aether
aether show-prompt -a Default
```

Replace `Default` with the name of your agent. Check its assembled prompt for
`tokenjuice wrap -- <command>` and `tokenjuice wrap --raw -- <command>`.

## How Aether loads the guidance

Tokenjuice appends the source to the top-level `prompts` list when one exists.
Agents without their own list inherit it. Tokenjuice also adds the source to
explicit per-agent lists and creates a list for an agent that has neither.
Existing entries stay in place. Set `AETHER_PROJECT_DIR` to target a different
project root.

`tokenjuice uninstall aether` removes the prompt references added by install.
References that predate the install can keep the file in use. Check the
assembled prompt again after removal.

## Verification

The [native fixture](../scripts/instruction-generation-e2e.mjs) uses Aether
0.10.15 with the minimal Anthropic preset and its `Default` agent. It checks
the output of `aether show-prompt` before install, after install and after
removal. Aether receives an instruction. The agent decides when to follow it.
