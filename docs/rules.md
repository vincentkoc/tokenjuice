# rules

## philosophy

rules should stay small, inspectable, and boring.

if a rule needs a novel mini-language to express itself, that usually means the engine needs a new capability instead of the rule file becoming cursed.

## Built-in checks and proof tools

Start with a command that already works in your project. Default wrapping
can combine stdout and stderr. Use `--keep-failures` to keep the two streams
and the exit code on failure. Use `--raw` for every captured line, including
progress messages from a successful run.

```sh
tokenjuice wrap --keep-failures -- lake build
tokenjuice wrap --keep-failures -- java -cp lib/tla2tools.jar tlc2.TLC Counter
tokenjuice wrap --raw -- lake env lean Example.lean
tokenjuice wrap --keep-failures -- ruff check src
```

The rules below only shorten complete results with exit status zero. Hooks
that lack an exit status leave these commands alone. Warnings, requests for
machine-readable output and unexpected lines can also keep a log intact.
The CLI checks whether its notice would use up the savings before adding it.

Try `tokenjuice wrap --max-inline-chars 80 -- lake build` to keep the final
job count on a short build summary. The limit applies before the CLI notice.
If the [lines needed for a verdict](#keeping-a-verdict-under-a-small-limit)
won’t fit, TokenJuice can return the full captured result.

Capture has a separate limit. For traces larger than 4 MiB, pass a byte count
such as `--max-capture-bytes 16777216` before `--`. This limit also applies to
`--raw`. A hook cannot recover lines the host has already truncated.

### Lean and Lake

| Command | What to expect |
| --- | --- |
| `lake build` | A clean build ends with its job count. A warning or missing completion line keeps the full log. |
| `lean`, `lake lean`, `lake env lean` | Repeated unused-variable warnings keep source locations and suggested names. Long paths from one file can be printed once. If the grouped list still exceeds the budget, the full report stays intact. Other output such as a `#eval` value keeps the whole result. |
| `leanchecker`, `lake env leanchecker` | Long lists of replayed modules show the first and last entries. |
| `lake test`, `lake lint` | Known compiler traces and inactive-linter notices can be shortened. Output from a custom test driver stays intact. |

### TLA+ and Quint

| Command | What to expect |
| --- | --- |
| `java -cp tla2tools.jar tlc2.TLC`, `java -jar tla2tools.jar` | Completed searches keep the seed, verdict and state counts. Counterexamples and `-tool` output stay intact. See [Java launchers](#java-launchers) for supported JVM options. |
| `java -cp tla2tools.jar tla2sany.SANY`, `java -cp tla2tools.jar pcal.trans` | Clean parsing and translation logs lose repeated progress. SANY can report semantic errors with exit code 0, so its diagnostics also determine whether the log stays intact. |
| `tlapm` | Successful proofs keep module locations, missing prover notices and obligation totals. Use `--raw` for individual proof steps. Multiple proof totals, failed obligations and toolbox output keep the full log. |
| `apalache-mc` | Successful checks keep the result, bounds and output paths. Checks with multiple invariants keep every name. Errors and counterexamples retain the trace. |
| `quint test`, `quint run`, `quint verify` | Clean runs can shorten passing tests, simulation traces and TLC progress. Look for the seed and trace statistics on simulation summaries. Failing traces and compiled JSON or TLA+ stay intact. |

### Everyday development tools

| Command | What to expect |
| --- | --- |
| Ollama `list` or `ls` | Long model tables show a count and a sample. Errors and unfamiliar table formats stay intact. |
| `tree` | Use `tokenjuice wrap -- tree` for top-level entries and totals. JSON, XML, links, full paths and errors stay intact. Post-tool hooks such as Codex keep the original tree for inspection. |
| `eza -1`, `eza --oneline` | Count simple filenames and show a sample. Decorations, extra columns and diagnostics keep the listing intact. |
| `ruff check`, `ruff format --check`, `ty check` | Clean checks keep the verdict. Findings, diffs and JSON output stay intact. The rules also recognize `uv run` and `uvx`. |
| `tokei --files .` | Keep the header, language counts and project total together in long tables. JSON and unfamiliar formats pass through. |
| `uv tree` | Count dependency rows and sample long trees. Keep JSON, reverse lookups, size reports and diagnostics intact. |
| `mypy`, `pyright`, `basedpyright` | The clean summary replaces verbose progress. Notes, warnings and errors keep the original report. |
| `cargo tree` | Count dependency rows and show a sample of plain trees. Keep custom formats, inverted trees, feature reports, duplicate searches and diagnostics intact. |
| `cargo build`, `cargo check`, `cargo clippy` | Clean runs end with the finished profile. Warnings and JSON messages stay intact. |
| `cargo nextest list` | Count tests and show a sample from plain listings. Preserve JSON, verbose output, filter expressions and diagnostics. |
| `deno check`, `deno lint`, `deno fmt --check`, `deno test` | Repeated filenames and passing checks can be shortened. Test output, failures and format diffs stay intact. |
| `go list`, `go list -deps` | Plain package paths show the count and a sample. Module queries, custom templates, JSON, test listings and diagnostics keep the original output. |
| `go test` | Shorten noisy test logs while keeping failure details. Keep every JSON record from `-json` and every test name from `-list`. |
| `golangci-lint run` | Long, clean runs keep the active linters, issue count and elapsed time. |
| `git lfs ls-files`, `git-lfs ls-files` | Show a count and sample when all entries have local content. Keep every line when a file is a pointer or the caller requests names, sizes or JSON. |
| `oxfmt --check`, `knip` | Keep the formatter verdict and summarize long unused-file lists. Use `--raw` before acting on a file inventory. |

## schema

the canonical JSON schema lives at `src/rules/tokenjuice-rule.schema.json`.

tokenjuice also validates rules at runtime and compiles regex at load time, so bad rules fail early.

## Java launchers

Use `match.java` to select an exact Java main class or the basename passed to
`java -jar`. For example, both invocations below run the TLA+ model checker.

```json
{
  "match": {
    "toolNames": ["exec"],
    "java": { "mainClasses": ["tlc2.TLC"], "jarNames": ["tla2tools.jar"] }
  }
}
```

```sh
java -Xmx2g -cp lib/tla2tools.jar tlc2.TLC Counter
java -jar lib/tla2tools.jar Counter
```

The matcher recognizes `-cp`, `-classpath`, `--class-path`, `-D` properties,
`-Xms`, `-Xmx`, `-Xss`, assertion switches, `-client`, `-server` and `--enable-preview`.
The supported VM flags are `-XX:+UseParallelGC`, `-XX:+UseG1GC` and
`-XX:ActiveProcessorCount=N` for positive N. Other switches, module launches
and argument files before the target leave the rule unmatched.
At equal priority, the launch target outweighs a plain `argv0` match. Alternative
executable names in `argv0` now contribute to the score only once.

## precedence

rule layers:

1. built-in rules in `src/rules`
2. user overrides in `~/.config/tokenjuice/rules`
3. project overrides in `.tokenjuice/rules`

override behavior is by `id`.

## shape

example:

```json
{
  "id": "git/status",
  "family": "git-status",
  "match": {
    "argv0": ["git"],
    "gitSubcommands": ["status"]
  },
  "transforms": {
    "stripAnsi": true,
    "prettyPrintJson": true,
    "dedupeAdjacent": true,
    "trimEmptyEdges": true
  },
  "filters": {
    "skipPatterns": [
      "^On branch ",
      "^Your branch is "
    ]
  },
  "summarize": {
    "head": 10,
    "tail": 4
  },
  "failure": {
    "preserveOnFailure": true,
    "head": 12,
    "tail": 12
  },
  "counters": [
    {
      "name": "modified",
      "pattern": "modified:"
    }
  ]
}
```

## fields

- `id`: stable override key
- `family`: high-level classifier family
- `match`: command/tool matching conditions. `gitSubcommands` matches the parsed Git subcommand after global Git options such as `-C` and `--git-dir`.
- `filters.skipPatterns`: lines to drop
- `filters.keepPatterns`: lines to prefer
- `filters.keepOnOverflow` selects complete lines from a successful run when the summary would be cut off.
- `transforms`: output normalization toggles
- `transforms.prettyPrintJson`: reformat parseable object/array JSON before line filters
- `summarize`: head/tail retention on success
- `failure`: more generous retention on failure
- `counters`: named regex counters used in summaries

### ordered arguments

Use `argvPrefixes` for a subcommand or a wrapper whose argument order matters.
Each alternative starts with the executable. The first item can match its full
path or basename. The remaining arguments match literally, in order, and
additional arguments may follow.

```json
{
  "match": {
    "toolNames": ["exec"],
    "argvPrefixes": [["ruff", "check"], ["uv", "run", "ruff", "check"]]
  }
}
```

This matches `ruff check src` and `uv run ruff check src`. It leaves
`ruff format check` and `echo ruff check` alone. Only the longest matching
prefix contributes to the rule score. Unused alternatives add no weight.
Use `argvIncludes` when the positions of the arguments do not matter.

## verify

run:

```bash
tokenjuice verify
```

that checks:

- JSON parses
- schema shape is valid
- regex patterns compile
- duplicate ids inside the same layer are rejected

`tokenjuice discover` and `tokenjuice doctor` use stored artifact metadata to show:

- commands that keep falling back to `generic/fallback`
- reducers that still save too little on real runs

## keeping complete output

The `cloud/gh` formatter keeps the original GitHub CLI response when an
array or JSON Lines stream contains an error or an unsupported row. This
preserves partial API errors and details such as branch commit identifiers.

A rule can leave selected results untouched. This is useful for structured
output, partial runs and tools that print diagnostics even when they exit 0.

```json
{
  "passthrough": {
    "unlessSuccessful": true,
    "unlessOutputMatches": "^Check completed$",
    "flags": ["--json", "--output-format"],
    "outputPatterns": ["^Error:", "^State [0-9]+:"]
  }
}
```

Any matching condition preserves the original text, including ANSI colors,
whitespace and line endings, before filtering and inline limits. The rule ID
stays in the classification and the reduction records no savings.

- `unlessSuccessful` requires a complete result with exit status 0 to compact.
  Partial results and captures cut off by `wrap` keep all available text.
- `unlessOutputMatches` requires a match in the ANSI-stripped text before
  compaction. Use a completion message to protect incomplete logs that still
  carry exit status 0. The expression uses Unicode and multiline flags.
- `unlessEveryLineMatches` accepts an array of Unicode regexes. Every
  nonblank line must match a whole expression. TokenJuice ignores ANSI
  colors and trailing whitespace for this check. For example,
  `["Building .+", "Check completed"]` keeps the complete log if a new
  diagnostic appears between build steps.
- `flags` matches a whole argument or the same flag followed by `=value`.
- `outputPatterns` searches ANSI-stripped text with Unicode and multiline
  regex flags. Use `^` and `$` to match line boundaries.

## Keeping a verdict under a small limit

Use `filters.keepOnOverflow` to select the lines that matter most when a
successful run exceeds the inline limit or the head and tail would omit
lines. For example, `lake build` can keep the final job count on its own.

```json
{
  "filters": {
    "keepOnOverflow": ["^Build completed successfully "]
  }
}
```

Supply at least one Unicode regular expression. The filter runs on the lines
that remain after normal filtering and removal of trailing whitespace.
The shorter form shows only the selected lines. It keeps indentation, order
and duplicates.
If none match or they cannot all fit, TokenJuice returns the original output.
The option only applies to line summaries with exit status zero. It leaves
raw and no-omit requests alone.

## fixtures

builtin reducers now have fixture files under `src/rules/fixtures`.

run:

```bash
tokenjuice verify --fixtures
```

that checks:

- rule integrity
- fixture loading
- expected reducer matching
- key text preserved or removed by the reducer

## rule-writing advice

- prefer specific `match` clauses over giant regexes
- keep counters factual and cheap
- do not invent prose in rules
- preserve failure detail more than success noise
- use project overrides for local weirdness, not built-ins

## fallback expectations

`generic/fallback` is intentionally deterministic and lossy. it is a safety net, not a high-quality summarizer.

- omitted middle sections are expected behavior under fallback head/tail retention.
- if a command family regularly needs middle-body details, add a specific reducer instead of complicating fallback.
- use `tokenjuice wrap --raw -- <command>` when a one-off run needs full reducer bypass.

## repository inventory reducers

built-in filesystem inventory reducers cover:

- `filesystem/find` matches `find`, `/bin/find` and `/usr/bin/find`. It counts paths before filtering the output for display and excludes diagnostics from the match count. It leaves output from `-exec`, `-execdir`, `-ok`, `-okdir`, `-printf` and `-print0` intact.
- `filesystem/ls`
- `filesystem/rg-files`
- `filesystem/git-ls-files`
- `filesystem/fd`

`ls`, `fd`, `fdfind`, `rg --files` and `git ls-files` count one-character filenames such as `a` and `5`. Whitespace-only lines do not add to the total.

host adapters may gate these reducers with the safe-inventory inspection policy. that policy keeps exact file reads raw, allows standalone inventory output, allows simple path-filtering pipelines, and rejects mixed command sequences or unsafe downstream transforms before reduction.
