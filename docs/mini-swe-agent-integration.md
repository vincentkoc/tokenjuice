# mini-SWE-agent integration

mini-SWE-agent support is beta.

`tokenjuice install mini-swe-agent` writes
`.mini-swe-agent/tokenjuice.yaml` in the current git/project root. This is a
YAML configuration fragment for mini-SWE-agent's observation template.

mini-SWE-agent recursively merges multiple config files when passed with `-c`.
Because setting `-c` replaces the default config list, load the default config
explicitly before the tokenjuice fragment:

```bash
mini -c mini.yaml -c .mini-swe-agent/tokenjuice.yaml
```

## Install

```bash
tokenjuice install mini-swe-agent
tokenjuice doctor mini-swe-agent
tokenjuice uninstall mini-swe-agent
```

Uninstall leaves local edits intact. If install replaced a custom file, uninstall
restores it only while the generated file is unchanged. Restore a missing backup
at the path in the error before retrying.

Set `MINI_SWE_AGENT_PROJECT_DIR=/path/to/workspace` to override the target
workspace explicitly.

## Behavior

- The fragment keeps mini-SWE-agent command execution unchanged.
- It encodes observations as JSON. Commands that return up to 10,000 characters
  keep their full output, including quotes, tabs and trailing newlines.
- Longer results keep the first and last 5,000 characters and report the
  omitted character count. The retry guidance appears only in these results.
  Return codes and exception details remain available at both sizes.

Run `tokenjuice doctor mini-swe-agent` to check an existing installation.
Rerun `tokenjuice install mini-swe-agent` to update a legacy XML fragment.

## Native check

With mini-swe-agent 2.4.6 installed in a disposable Python environment, run
`pnpm build` and then `node scripts/mini-swe-agent-e2e.mjs "$(command -v mini)"`
on macOS or Linux. The fixture starts the real CLI with a local scripted model.
It inspects the next request after each command, including a raw read, a
10,000-character read and a longer command that exits 7. It also checks that a
timeout keeps partial output, the exception message and the host’s return code,
then verifies removal.

The fragment gives advice. The agent still chooses whether to wrap a command.
`tokenjuice wrap --raw` bypasses tokenjuice reduction. The host still limits
observations, so narrow a large read to see the missing section.
