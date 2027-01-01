# tokenjuice spec

## summary

tokenjuice is a TypeScript-first output compaction system for terminal-heavy and agent-heavy workflows.

it has two explicit product surfaces:

- `tokenjuice`: the core library + CLI
- host integrations such as `@openclaw/tokenjuice`: adapters over documented host surfaces

the package reduces observed output after execution, can store raw output as a local artifact when explicitly requested, and keeps prompt-facing text compact and deterministic.

## goals

- cut transcript token waste without changing command semantics
- keep raw output recoverable and inspectable
- prefer deterministic reducers over vague summaries
- keep the core host-agnostic
- make the CLI clean enough for npm first, then brew/apt/dnf packaging

## non-goals

- silent command rewriting by default
- turning v1 into an LLM summarizer
- becoming a shell framework
- trying to solve every tool class in one release

## truncation model

tokenjuice intentionally uses deterministic truncation as a default strategy for prompt-facing output. this is a cost/clarity tradeoff, not an error path.

there are two independent boundaries:

- reducer boundary: rule summaries (especially `generic/fallback`) keep head/tail slices and may omit middle sections.
- capture boundary: `tokenjuice wrap` enforces `--max-capture-bytes` (default `4mb`) to avoid unbounded memory growth while collecting tool output.

important implications:

- `--raw` is the explicit escape hatch for reducer compaction.
- `--raw` does not bypass capture limits; increase `--max-capture-bytes` when full capture is required.
- frequent `generic/fallback` matches on a command family are a reducer-coverage signal, not a reason to make fallback "smarter".

## architecture

### core package

the core package owns:

- classification
- reduction
- artifact storage
- rule loading and validation
- CLI behavior

the public model is deliberately plain-object heavy. no framework assumptions, no giant class graph.

### adapters

host adapters should own:

- hook wiring
- host-specific storage defaults
- message conversion
- retrieval seams when needed
- host-native installation surfaces such as hooks or extension files

if reducer logic starts leaking into an adapter, the boundary is wrong.

For contributor guidance, see the [integration playbook](integration-playbook.md).

host adapters choose an inspection policy before calling the shared compactor. the Codex, Claude Code, and pi adapters use the safe-inventory policy:

- exact file-content reads stay raw (`cat`, `sed`, `head`, `tail`, `nl`, `bat`, `jq`, `yq`)
- size and prose shape do not change this. a file read over 4,000 characters stays raw
- `jq . package-lock.json` is the legacy human lockfile summary; `cat package-lock.json`, jq projections, and explicitly formatted jq reads stay raw
- standalone repository inventory commands can compact when they are inventory-only (`find`, `ls`, `rg --files`, `git ls-files`, `fd`)
- inventory pipelines compact only when downstream commands are structural stdin transforms (`sort`, `head`, `tail`, `uniq`)
- source inventory commands that execute other commands, such as `find ... -exec ...` or `fd --exec ...`, stay raw
- `wrap` and the shared reducer keep `find` and `fd` actions intact through `env` and shell wrappers. This includes `find -ls`, custom `fd` and `fdfind` formats (`--format`) and detailed listings (`-l`, `--list-details`).
- mixed command sequences and unsafe inventory pipelines stay raw

Explicit machine formats (`git status --porcelain[=<version>]`, its abbreviations starting at `--porc`, `git status -z`, and `git ls-files -z`) stay verbatim in the shared reducer and shell-result compactor, independently of the host's inventory policy. Observed NUL-delimited Git results also stay verbatim even if an alias hides the underlying subcommand. Human Git status and ordinary inventories can still compact.

When `find`, `fd`, `fdfind`, `rg --files` or `ls` emits NUL-separated paths, `wrap` and the shared reducer preserve the captured output. A filename can contain newlines, so the reducer cannot safely count or shorten these lists by line.

Failed `make` and `docker build` reductions prioritize intact diagnostic lines from before any rule filtering and identify the observed nonzero exit. They keep the captured output if a cause cannot be identified, its diagnostics do not fit, or the exit is unknown.

OpenClaw's shell-result adapter admits a replacement and records its savings using the delivered text including its notice (or the unchanged text if kept). This does not change library `inlineText` measurements or artifact-retention defaults.

## operating modes

T3 Code delegates execution to provider agents. See the
[provider configuration and verification guide](t3-code-integration.md) for its
compatibility boundary; an underlying adapter passing does not qualify T3's
provider propagation.

### reduce

reduce text from stdin or a file:

```bash
tokenjuice reduce
tokenjuice reduce build.log
pnpm test 2>&1 | tokenjuice reduce
```

### reduce-json

reduce a structured tool payload for host adapters:

```bash
cat payload.json | tokenjuice reduce-json
tokenjuice reduce-json payload.json
```

this is the machine-facing protocol surface. it accepts either:

- a direct `ToolExecutionInput` JSON object
- an envelope with `{ input, options }`

For NUL-delimited Git output, use `wrap` or the library directly; `reduce-json` rejects NUL in text fields.

### wrap

explicitly run a command through tokenjuice:

```bash
tokenjuice wrap -- git status
tokenjuice wrap --store -- pnpm test
```

this is command wrapping, not command rewriting.

If the child is terminated by a signal rather than returning an exit code, `wrap` keeps the captured text, reports the observed `signal` in its JSON result, and still returns the wrapper status of 1. No exit code is attributed to the child in artifact metadata in this case.

Text-mode wrapping measures the complete emitted text, including the compaction
notice, recovery command, and line ending. If that notice would erase the saving,
the wrapper returns the captured output. `--tee` statistics include the streamed
output as well as the final summary; expansion remains visible as negative
savings. JSON and default library results continue to measure `inlineText`.

Reading a file with `git show REV:path` or reading the GitHub repository
contents or Git blob API with `gh` or `ghx` keeps the complete text, even
when it looks like a JSON summary or a patch. Ordinary `git show` commit
output can still be shortened.

### artifact

inspect stored raw output:

```bash
tokenjuice ls
tokenjuice cat tj_xxxxx
```

### verify

validate the loaded rule set:

```bash
tokenjuice verify
tokenjuice verify --format json
tokenjuice verify --fixtures
```

### discover

inspect stored artifacts and surface likely next reducer work:

```bash
tokenjuice discover
tokenjuice discover build.log --source-command "pnpm tsc --noEmit" --exit-code 2
```

### doctor

summarize reducer health and savings:

```bash
tokenjuice doctor
tokenjuice doctor hooks
tokenjuice doctor pi
tokenjuice doctor pi-go
cat build.log | tokenjuice doctor --source-command "pnpm eslint src" --exit-code 1
```

### stats

Summarize bounded compaction metadata:

```bash
tokenjuice stats
tokenjuice stats --format json
tokenjuice stats --timezone utc
tokenjuice stats --limit 1000
```

daily stats are bucketed in the local timezone by default. pass `--timezone utc` for UTC buckets or an IANA timezone such as `America/New_York` for explicit reporting.
stats read the bounded metadata-segment store only. output identifies legacy sidecars as excluded, reports partial coverage, and returns a cursor when another page is available. set `TOKENJUICE_STATS=off`, or pass `--no-stats` to `reduce` or `wrap`, to suppress metadata and hook-debug telemetry writes.

### install, doctor, and uninstall

Choose a supported route from the [integration catalog](integrations.md) and read its guide.
Some hosts use explicit wrapping or a separate plugin instead of `tokenjuice install`.
For example:

```bash
tokenjuice install claude-code
tokenjuice doctor claude-code
tokenjuice doctor hooks
tokenjuice uninstall claude-code
```

Install and uninstall preserve unrelated configuration within each adapter's documented ownership boundary.

Claude Code prefixes resolvable executable Bash commands with `tokenjuice wrap`
without starting another shell. Compound commands, shell builtins, redirects,
heredocs, missing commands and non-executable files remain native and are not
automatically compacted. Native Windows commands also remain with the host shell;
WSL uses the POSIX wrapping path. Claude owns shell selection
and shell state; `TOKENJUICE_CLAUDE_CODE_SHELL` no longer selects a nested shell.
Existing descriptions are preserved; when absent, the original command supplies
a bounded, single-line label instead of the wrapper command.

Pi records the backup filename suffix and checksum in the generated extension.
When no extension existed before install, uninstall leaves old backups alone.
If the recorded backup is missing or changed, reinstall and uninstall stop
before replacing the extension. Restore the original backup bytes before
retrying. Older generated extensions without this marker retain their previous
lookup behavior.

`doctor hooks` checks installed wiring, including stale Homebrew paths. A successful check does not establish native host execution.
CodeBuddy doctor verifies persisted config, not active-session activation.
Follow the [CodeBuddy activation steps](codebuddy-integration.md) after an external configuration change.

For a local build, use the host's documented `--local` route with disposable configuration.
Follow the isolated example in the [integration playbook](integration-playbook.md#manual-verification-flow).
Retired additive hooks do not support new automatic installations. Their guides describe explicit wrapping and scoped legacy cleanup.

## rule model

tokenjuice uses JSON rules because they are easy to parse, easy to validate, and easy to inspect in tooling.

rule behavior is intentionally small:

- `match`
- `filters`
- `transforms`
- `summarize`
- `failure`
- `counters`

more power belongs in the core engine first. a huge DSL too early is how these tools get gross.

## rule precedence

rules load in this order:

1. built-in rules
2. user rules from `~/.config/tokenjuice/rules`
3. project rules from `.tokenjuice/rules`

later layers override earlier ones by rule id.

this gives a sane default without forcing people to fork the package for one weird project.

## artifact model

raw artifacts are file-backed in v1:

- one raw text file
- one metadata JSON sidecar

default storage is `~/.tokenjuice/artifacts`. set `TOKENJUICE_ARTIFACT_DIR`
to override that base directory, or pass `storeDir` through the library/cli
surfaces that already support it.

raw retention is opt-in. statistics use daily, sharded JSONL segments under
`metadata-v1/`, capped by default at 14 days, 8 shards per day, and 1 MiB per
segment. readers are paged and bounded by file count and segment size. metadata
references identify `metadataFormat: "jsonl-segment"` and `metadataRecordId`;
the shared `metadataPath` is a segment container, not a standalone JSON object.

statistics keep the command family and matched reducer. both the original
command and the command selected during classification are omitted from new
segments and from stats reads of existing segments. existing files are unchanged.
opt-in raw artifact sidecars can include the full command and its arguments.

when stats are enabled, Codex writes the same diagnostic record to
`tokenjuice-hook.last.json` and the daily `tokenjuice-hook.history-v1/`
segments. both use `commandFamily` when available and omit the shell command.
the hook launcher path and available session identifiers remain for diagnostics.

`pnpm analyze:codex-logs` measures the net character change for rewrites the
hook emitted. a skipped candidate contributes zero savings. larger replacements
reduce the net savings. missing or truncated measurements count as `unmeasured`
and are excluded from size totals. older hooks measured text before formatting,
so their character counts cannot establish model input tokens or cost savings.

run `pnpm analyze:codex-logs --hooks-only --format json` to skip sessions.
the analyzer reads one bounded page of up to 10,000 hook events, newest
segment names first. it falls back to the legacy history file (up to 2 MiB)
only if the segment read was empty and complete. check `source` and `partial`
before comparing counts. a missing log does not establish zero usage.
on Node versions without built-in TypeScript support, run `pnpm build` first.

legacy artifact sidecars remain readable through raw-artifact APIs. stats do not
scan, migrate, rewrite, or delete them.

## reliability priorities

- keep raw artifact storage opt-in, with one named exception: the pi extension stores the raw bytes of every rewrite (default `~/.tokenjuice/artifacts`, override with `TOKENJUICE_ARTIFACT_DIR`) so its compaction notice always names a recoverable artifact; a kept output stores nothing
- store raw artifacts with private permissions where the platform supports it
- validate artifact ids before lookup
- bound captured output and direct input sizes so hostile or accidental huge logs do not blow up memory
- validate rule structure before loading
- compile regex once at load time, not every reduction call
- choose the most specific matching rule, not the first one that happens to match
- keep fallback behavior deterministic
- preserve more context on non-zero exits
- make verification cheap and scriptable
- make diagnostics artifact-driven so tuning follows real usage
- make savings measurable per reducer and per command over time
- keep reducer behavior pinned with fixture-backed verification

## distribution

Requires Node.js 22 or newer. The compiled JavaScript package follows one distribution path:

- build TypeScript to runnable JavaScript in `dist/`
- publish the npm package with the `tokenjuice` bin entry
- generate a GitHub release tarball with `dist/` plus a small launcher
- generate a Homebrew formula from that tarball

that keeps npm, `npx`, global installs, and Homebrew aligned around one executable surface instead of juggling a second native-binary path too early.


## Delivered-output token benchmark

Run `pnpm build && pnpm bench:quality` to check fixed CLI and Codex fixtures in an isolated home. The benchmark checks required content and passthrough behavior before reporting token counts from pinned `gpt-tokenizer` encodings (`o200k_base` and `cl100k_base`). It counts complete CLI stdout, including notices and tee output, or the complete Codex `stopReason` envelope. Passthroughs and negative savings remain in the totals.

These are output-fixture measurements, not conversation replay, provider billing, cache savings, or a claim about other tokenizers. The run writes no raw-output artifacts or usage statistics. See the [tokenizer API](https://github.com/niieani/gpt-tokenizer#usage) for encoding details.
