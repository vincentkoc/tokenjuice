# Agent Layer integration

Agent Layer support is beta. After `al init`, Tokenjuice can write guidance to
`.agent-layer/instructions/tokenjuice.md`. Agent Layer reads this file when
you run `al sync` and generates instructions for clients such as Codex.
Each agent still decides whether to follow the guidance and wrap a command.

When install replaces a project file, it records the specific backup in
the generated instructions. Uninstall restores that copy if both files
are unchanged. It leaves local edits and unrelated files in place. A
missing or modified backup stops restoration.

## Install

Start in the project root. Run `al init` if this is a new Agent Layer project.

**Agent Layer 1.x** requires an explicit order for every local instruction.
Add the following table to `.agent-layer/config.toml` using an order that no
other local or imported instruction uses. Keep the filename `tokenjuice.md` unique
across both groups and the instructions directory, including case and
Unicode-normalized variants. The number
below is an example.
Skip this step on 0.9.1.

```toml
[[instructions.local]]
selectors = ["tokenjuice.md"]
order = 40
```

Run these commands together, before any other sync. Agent Layer expects
every selected file to exist and every local instruction to have a declaration.

```sh
tokenjuice install agent-layer
tokenjuice doctor agent-layer
al sync
```

Check the generated `AGENTS.md` for `tokenjuice wrap -- <command>` and
`tokenjuice wrap --raw -- <command>`. The latter requests raw output.
If your project targets other clients, check their generated instructions.

Tokenjuice recognizes 0.x and 1.x release pins such as `1.9.5` and `v1.9.5`
in `.agent-layer/al.version`. It leaves other major versions alone.
Repair an empty or invalid pin before continuing. Tokenjuice reads the TOML and
checks the order for the single `tokenjuice.md` selector. Tokenjuice leaves
`config.toml` unchanged and backs up an existing instruction before replacing
it. The library applies the same checks if you pass an initialized
project’s instruction path directly. Use the exact filename `tokenjuice.md`
even on case-insensitive filesystems. A custom file outside the project’s
instruction directory stays independent.

Agent Layer 1.x cannot sync if `.agent-layer` or its `instructions` directory
is a symbolic link. Keep both directories in the project. An external
shortcut to the ordinary instructions directory still uses the project’s
declaration. The 0.9.1 host also accepts linked directories.

Running `al sync` checks the complete configuration and refreshes client files. See [Agent Layer’s instruction reference](https://agent-layer.dev/docs/reference/#git-backed-instructions)
for import and ordering options.

## Uninstall

On Agent Layer 1.x, remove the `[[instructions.local]]` table that selects
`tokenjuice.md` first. Leave other tables in place. Tokenjuice refuses to
delete the file while that declaration still points to it. Restore a missing
`config.toml` before uninstalling.

```sh
tokenjuice uninstall agent-layer
al sync
```

Check that the generated instructions no longer include the guidance. The
install, sync and removal sequence was exercised with Agent Layer 0.9.1,
1.0.0, 1.9.5, 1.9.6 and 1.10.0 on macOS. This test covers generated instructions only.
