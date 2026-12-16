# Aider integration

Aider support is beta.

`tokenjuice install aider` writes `CONVENTIONS.tokenjuice.md` in the current
workspace. Load it with:

```bash
aider --read CONVENTIONS.tokenjuice.md
```

or add the file to `.aider.conf.yml` using Aider's `read` configuration.

## Behavior

- The convention tells Aider to prefer `tokenjuice wrap -- <command>` for
  terminal commands likely to produce long output.
- The convention tells Aider to treat compacted output as authoritative.
- The only documented escape hatch is `tokenjuice wrap --raw -- <command>`.
- Existing `CONVENTIONS.tokenjuice.md` content is backed up before install.
  Uninstall restores that exact backup if the generated file is unchanged.
  Leave the recorded backup in place. If it changes or goes missing, restore
  it before retrying. Uninstall leaves edited or unrelated files alone.

## Check what reaches the model

Aider 0.86.2 loads the convention through [`--read` or the YAML `read` setting](https://aider.chat/docs/usage/conventions.html).
Installing the file alone leaves the prompt unchanged. If you added a `read`
entry to `.aider.conf.yml`, remove that entry yourself when uninstalling.
TokenJuice leaves your Aider configuration intact.

With `aider-chat==0.86.2` installed in a separate Python environment, run
the check from this repository.

```sh
pnpm build
node scripts/aider-e2e.mjs "$(command -v aider)"
```

A local model fixture checks the request in each mode and after removal.
The model chooses whether to follow the convention. Aider retains control
over commands and their output.
