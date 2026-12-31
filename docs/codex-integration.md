# Codex CLI integration

Use `tokenjuice wrap -- <command>` for compaction in Codex CLI 0.179.0. The native
`PostToolUse` Bash payload supplies plain output without the command's exit
status. Replacing that output could remove the failure status that Codex adds
before its next model request. The hook therefore leaves these results intact
and adds no duplicate summary.

```sh
tokenjuice wrap -- find src -type f
tokenjuice wrap --raw -- find src -type f
```

To put the commands in the project instructions, run `tokenjuice install agents-md`.
Use `tokenjuice wrap --keep-failures -- <command>` when a failed command must
retain its stdout, stderr and exit status within the capture limit. The
[project guidance](agents-md-integration.md) leaves the choice to the agent.

The optional hook installer remains available for payloads that supply an
explicit exit code:

```sh
tokenjuice install codex
tokenjuice doctor codex
tokenjuice uninstall codex
```

If `codex-hooks` manages your hooks, keep it on `PATH` for both install and
uninstall. Tokenjuice registers a fragment in
`hooks.d/tokenjuice.post-tool-use.json` beside the effective `hooks.json`.
If the fragment exists and Tokenjuice cannot find the renderer, it leaves both
files alone. Restore `codex-hooks` on `PATH` and retry the command. Editing only
`hooks.json` can cause a removed hook to return the next time the renderer runs.

If an older hook names a Node executable under `Cellar/node/<version>` or
`Cellar/node@<major>/<version>`, rerun `tokenjuice install codex` and then
`tokenjuice doctor codex`. The installer uses the formula's stable `opt` path
when it resolves to the running Node executable. Homebrew can then upgrade
Node without rewriting the hook.

If the shell and hook use separate installations, check both launchers.
`tokenjuice doctor codex` compares the running version with a resolved Homebrew
Cellar version or the Tokenjuice package beside `dist/cli/main.js`. It does
this without running the configured program. Update the installation the hook
actually uses. A shell shim or custom wrapper can hide the package version.

Review the installed hook through Codex's `/hooks` interface before enabling it.
Doctor checks the installed configuration; an `ok` result does not establish that
the native host supplies the status needed for compaction. The local debug record
reports `missing-exit-code` when the hook keeps a result for this reason.

For eligible successful payloads, the hook returns `continue: false` with a
delimited observation in `stopReason`. This replaces the original result without
adding a second developer message or rejecting a nested tool promise. Explicit
failures, raw bypasses, and exact reads retain their existing guards. See the
[official hook output contract](https://learn.chatgpt.com/docs/hooks).

The complete `stopReason` observation must be smaller than the original output.
The hook keeps the original when the envelope removes the savings. Statistics
measure the delivered observation, including its recovery command when raw
retention is enabled; kept output records zero savings.

## Native acceptance test

```sh
pnpm build
node scripts/codex-e2e.mjs /path/to/codex
```

CI runs this fixture on macOS with the native read-only sandbox. The hosted
Ubuntu runner cannot configure sandbox loopback (`RTM_NEWADDR: Operation not
permitted`), including with the distribution's `bubblewrap` package. Linux native
acceptance remains unqualified; see Codex's [sandbox setup guide](https://learn.chatgpt.com/docs/sandboxing)
for its host requirements.

The fixture runs pinned Codex CLI 0.179.0 against a loopback Responses API endpoint
in a disposable home and project. It captures the next model request after each
real shell command, comparing baseline, installed and uninstalled sessions for a complete
80-file listing, exact CRLF content, explicit wrapping, raw bypass, and a failed
listing with exit code 7, both directly and with `--keep-failures`. It checks native command status events, verifies that
the installed hook actually ran its status guard, and rejects duplicate
observations. Chunk IDs and elapsed time are excluded from comparisons; output
and exit status remain exact.

The fixture disables plugins and marketplace discovery prefetch, uses a local
model catalog and file-based authentication storage, and needs no provider
credentials. Its one-off `--dangerously-bypass-hook-trust` invocation is
limited to the freshly installed hook after checking its exact executable,
arguments, matcher, and sole hook entry. The native read-only sandbox remains
enabled. Real user hook trust and configuration are untouched.

This qualifies the pinned macOS foreground shell path and explicit wrapping. Remote
provider availability, reasoning quality, and code-mode execution are outside
this test.
