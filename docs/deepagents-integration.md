# Deep Agents Code integration

Deep Agents Code support is beta.

`tokenjuice install deepagents` inserts a marker-delimited instruction block
into `.deepagents/AGENTS.md` at the current git/project root. Deep Agents Code
loads project instructions from that file, so the preferred Deep Agents-specific
path keeps the tokenjuice guidance scoped to Deep Agents without editing
repo-wide agent instruction files.

## Install

```bash
tokenjuice install deepagents
tokenjuice doctor deepagents
```

## Behavior

- The instruction block tells Deep Agents Code to prefer `tokenjuice wrap -- <command>` for terminal commands likely to produce long output.
- The instruction block tells Deep Agents Code to treat compacted output as authoritative.
- The only documented escape hatch is `tokenjuice wrap --raw -- <command>`.
- Existing `.deepagents/AGENTS.md` content is backed up before install and preserved around the tokenjuice block.

## Check the agent graph

Deep Agents Code reads the TokenJuice block alongside the project’s root
`AGENTS.md`. The agent chooses whether to wrap a command. An unwrapped command
still returns the host’s ordinary result.

Build TokenJuice, then run the check from this repository with Python 3.14
and [uv](https://docs.astral.sh/uv/).

```sh
pnpm build
uv run --no-project --python 3.14 --with deepagents-code==0.2.26 --with deepagents==0.7.51 python scripts/deepagents-e2e.py
```

The fixture calls the package’s `create_cli_agent` in a disposable project.
A scripted model uses an in-memory HTTP transport. The fixture checks the
next request after direct and wrapped listings, a raw listing, a text read
and a missing file. The host normalizes CRLF to LF. Both failures keep the
status and stderr. Uninstall removes the guidance and preserves the root
instructions.

This check covers the in-process agent and its shell tool. The separate
LangGraph server, interactive terminal and hosted models remain unverified.
