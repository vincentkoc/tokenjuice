# Open WebUI integration

Open WebUI support is beta.

`tokenjuice install openwebui` writes
`.openwebui/tools/tokenjuice_compact.py` in the current git root, or in
`OPENWEBUI_PROJECT_DIR` when set. This is a Workspace Tool source file that you
review and import manually in Open WebUI.

Open WebUI Workspace Tools execute Python on the server, so tokenjuice does not
auto-import into an Open WebUI instance, modify its database, or enable the tool
globally.

## Install

```bash
tokenjuice install openwebui
tokenjuice doctor openwebui
```

Then import the generated Python file through Open WebUI's Workspace Tool flow.
Review the source before saving it, and restrict Workspace access to trusted
administrators.

## Behavior

- The tool exposes `compact_terminal_output(command, output, exit_code)`.
- The `command` argument is metadata for tokenjuice rule matching. It is not
  executed. The exported tool identifies captured terminal output as
  `exec` so commands such as `find` match their built-in rules. If you used
  an older export, install it again and reimport it in Open WebUI.
- The `output` argument is the terminal output text to compact.
- The tool invokes `tokenjuice reduce-json` with a fixed argv list; it does not
  use `shell=True`, and the subprocess call is offloaded from Open WebUI's async
  event loop.
- Admin valves configure the `tokenjuice` executable path, timeout, maximum
  input size, and maximum returned text size.
- `tokenjuice doctor openwebui` treats edited tool source as broken, and
  `tokenjuice uninstall openwebui` refuses to delete edited or replaced source
  files. If installation replaces a file, the generated Python comment
  identifies its backup. Removal restores the original bytes and stops if
  that backup has changed or is missing.

## Check the exported tool

After `pnpm build`, run `python3 scripts/openwebui-tool-e2e.py` with
Pydantic 2 installed. The check imports the actual export in a disposable
project and exercises its async method against the built CLI. It verifies
restoration, output compaction, exact reads and input limits. A Workspace
import and a chat session remain separate checks.

## Current beta caveat

This is not a shell hook. It does not intercept Open WebUI's Open Terminal,
MCP, OpenAPI tools, or arbitrary Workspace Tools. It is a safe reviewable bridge
for compacting terminal output that is already present in a chat or workflow.

For command-running workflows, keep command execution outside this tool and pass
only captured output into `compact_terminal_output`.
