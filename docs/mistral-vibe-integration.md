# Mistral Vibe integration

`tokenjuice install mistral-vibe` adds a managed section to the root
`AGENTS.md` of the current Git project. Vibe decides which instructions to load
and which commands to run. This integration gives the agent guidance.

```bash
tokenjuice install mistral-vibe
tokenjuice doctor mistral-vibe
```

Set `MISTRAL_VIBE_PROJECT_DIR` to select a different project root.
An `ok` report confirms that the file contains the managed guidance.
It cannot establish project trust or shell configuration.

## Check the running session

Vibe 3.2.4 ignores the project file in an untrusted directory. For a project
you already trust, `vibe --trust` grants trust for that invocation. Start a
fresh session after installing or removing the guidance.

Ask Vibe to run these commands in its own shell and compare the results
with your terminal.

```sh
command -v tokenjuice
tokenjuice --version
```

A login shell can put a different installation first on `PATH`. If the versions
differ, select the intended executable in that shell. For example, use its
absolute path for a one-off check.

The instructions suggest `tokenjuice wrap -- <command>` for noisy output and
`tokenjuice wrap --raw -- <command>` to bypass reduction. Vibe still owns
command approval and execution.

## Verify and remove

Run `pnpm build` and then
`node scripts/mistral-vibe-e2e.mjs "$(command -v vibe)"` with Vibe 3.2.4.
The fixture uses temporary homes, a local scripted provider and one disposable
workspace. It checks the first request with and without trust, then reads the
next model request after each command. It checks version selection, a noisy
listing, exact and raw reads, and a failing command. It verifies the managed
section disappears on removal while the original project reminder remains.
The model follows a script, so this does not measure voluntary use.

`tokenjuice uninstall mistral-vibe` removes the managed block.
If the markers are malformed, run `tokenjuice doctor mistral-vibe` and
repair the markers before trying again.
