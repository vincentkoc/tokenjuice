# rules

## philosophy

rules should stay small, inspectable, and boring.

if a rule needs a novel mini-language to express itself, that usually means the engine needs a new capability instead of the rule file becoming cursed.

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

- `filesystem/find`
- `filesystem/ls`
- `filesystem/rg-files`
- `filesystem/git-ls-files`
- `filesystem/fd`

host adapters may gate these reducers with the safe-inventory inspection policy. that policy keeps exact file reads raw, allows standalone inventory output, allows simple path-filtering pipelines, and rejects mixed command sequences or unsafe downstream transforms before reduction.
