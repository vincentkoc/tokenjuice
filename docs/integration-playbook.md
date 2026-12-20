# host integration playbook

this document is the implementation checklist for adding a new host integration (like codex, claude-code, codebuddy, cursor, pi).

## when to use this

use this before opening a PR that adds `tokenjuice install <host>` or any new hook/adapter path.

## design decisions first

define the host hook model before writing code:

- can the host rewrite shell input before execution?
- can the host replace shell output after execution?
- are hooks file-based, extension-based, or api-based?
- does the host return plain text, structured json, or both?

pick one integration mode:

- post-tool compaction (preferred when shell output can be replaced safely)
- pre-tool command wrapping (use `tokenjuice wrap` when post replacement is unavailable)
- instruction or skill guidance (when the documented host surface cannot rewrite commands/results)
- provider configuration or migration guidance (when the product delegates execution or has retired)

Automatic pre-tool wrappers pass `--keep-failures` so failed stdout/stderr and exit status survive without reduction (within the normal capture limit). Manual `tokenjuice wrap` keeps its existing default. Native acceptance must inspect all lines of a long failing command, not just a short error message.

for pre-tool wrapping, preserve shell semantics (for example `bash -lc '<cmd>'`) and ensure classification normalization can recover the nested command.

## implementation checklist

for a new host adapter in `src/hosts/<host>/index.ts`:

- install flow
  - write/update host config atomically
  - preserve unrelated keys
  - keep installation idempotent (replace prior tokenjuice entry, keep non-tokenjuice entries)
- doctor flow
  - detect disabled / warn / broken / ok states
  - validate expected command against installed command
  - report missing executable paths
  - return a single repair command
- runtime hook flow
  - parse hook payload defensively
  - skip non-target tools/events early
  - preserve explicit raw bypass behavior
  - never throw hard on hook input parse failures

then wire CLI + exports:

Application-owned SDK hooks and middleware use package exports and native application registration instead of CLI install/doctor/uninstall targets. A host-owned plugin manager can own that lifecycle. Document the native install, verification, disable, and removal route, package the required assets, and verify the real runtime boundary. Do not add fake configuration commands for application source code.

- `src/cli/install-commands.ts`, `src/cli/uninstall-commands.ts`, `src/cli/doctor-commands.ts`
  - add a handler for `install <host>`, `uninstall <host>`, and `doctor <host>`
  - register it (and any alias) in `installCommands`, `uninstallCommands`, and `doctorCommands`
- `src/cli/main.ts`
  - the "currently supports" host lists in `runInstall` / `runUninstall`
  - usage text
  - runtime hook entry command if needed
- `test/cli/host-commands.test.ts`
  - add the host (and aliases) to `HOST_TARGETS` and record its transcript with `pnpm exec vitest run test/cli/host-commands.test.ts -u`
- `src/index.ts`
  - runtime/install/doctor exports
  - result/report type exports
- `src/hosts/shared/hook-doctor.ts`
  - add the host to aggregate doctor report

### symlinked settings

Claude Code, CodeBuddy, and Droid update the resolved settings file while preserving
its symlink and permissions. Broken links must have their target restored before
installing. The writer checks for changed contents or a retargeted link before
replacing the file and asks you to retry when it detects another edit. Avoid editing
settings concurrently with install or uninstall: portable filesystem rename cannot
make that check and replacement atomic against another writer.

## test strategy (required)

add host-specific tests and aggregate tests:

- `test/hosts/<host>.test.ts`
  - install idempotency
  - preserve unrelated config fields
  - doctor status matrix (`disabled`, `warn`, `broken`, `ok`)
  - runtime behavior (rewrite/skip/bypass paths)
- aggregate coverage
  - update tests for `doctorInstalledHooks` if the new host is included there

## critical test isolation rules

new adapters often fail CI/local due to leaked machine config. isolate host homes explicitly:

- set and reset host env vars in each suite (`CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `CLAUDE_HOME`, `CURSOR_HOME`, `PI_CODING_AGENT_DIR`, `OPENCODE_CONFIG_DIR`, `XDG_CONFIG_HOME`, `COPILOT_HOME`, `TOKENJUICE_CLAUDE_CODE_SHELL`, `TOKENJUICE_CURSOR_SHELL`, `SHELL`, etc.)
- `COPILOT_HOME` affects **copilot-cli only**; VS Code Copilot Chat ignores it and always resolves under `$HOME/.copilot/hooks/`. If your adapter should not depend on `COPILOT_HOME`, add an explicit test that sets it to a decoy path and asserts the install does not land there.
- avoid reading real `~/.<host>` in tests
- use temp dirs for all config paths
- restore `PATH` after each test

### shared hook dirs (hazard)

copilot-cli and vscode-copilot both read every `*.json` under `~/.copilot/hooks/`. install each host under a per-host filename (`tokenjuice-cli.json` and `tokenjuice-vscode.json`) so neither host's install overwrites the other. doctor for both hosts scans sibling files and reports stray tokenjuice entries.

if you add a new host to aggregate doctor logic, existing aggregate tests may start failing unless they set that host's env home to temp storage.

### shared Codex hooks renderer

when `codex-hooks` is executable on `PATH`, the Codex installer registers the
top-level `{"hooks": ...}` fragment as `tokenjuice.post-tool-use` and leaves the
effective `hooks.json` write to that renderer. uninstall unregisters the same
integration id. install and uninstall both provide the detected legacy
Tokenjuice group as an owned-source manifest so the renderer can adopt or
remove pre-fragment standalone state. without the renderer, Tokenjuice can update a regular
standalone hooks file with a source-content check; it refuses to replace an
externally owned symlink.

standalone install and uninstall remove only Tokenjuice commands from a matcher
group and preserve nested custom commands. the shared renderer currently owns
whole groups, so Tokenjuice rejects a mixed Tokenjuice/custom group before
invoking it; split those commands into distinct matcher groups and retry.

## regression gates before merge

Use focused tests while iterating:

```bash
pnpm exec vitest run test/hosts/<host>.test.ts
```

Before handoff, run the gates in [CONTRIBUTING.md](../CONTRIBUTING.md):

```bash
pnpm verify
pnpm verify:package
```

if you changed normalization/classification paths, also run:

```bash
pnpm exec vitest run test/core/command.test.ts test/core/classify.test.ts test/core/trace.test.ts
```

## manual verification flow

Run from the repository root. Use disposable configuration and the local build, rather than the installed CLI.
This example uses Claude Code:

```bash
pnpm build
fixture_home="$(mktemp -d)"
HOME="$fixture_home" CLAUDE_CONFIG_DIR="$fixture_home/.claude" node dist/cli/main.js install claude-code --local
HOME="$fixture_home" CLAUDE_CONFIG_DIR="$fixture_home/.claude" node dist/cli/main.js doctor claude-code --local
```

For another host, use its guide to isolate every host-specific configuration variable.
Keep the disposable home until verification and uninstall checks finish.

For Claude Code, CodeBuddy, Cursor, Devin, Empryo, ZCode and VS Code Copilot, check the
pre-tool hook command and its `--wrap-launcher` argument. The two paths can
use separate installations. Doctor compares recognizable Tokenjuice package
versions with the CLI you invoked. An opaque shim can hide the installed version.
After an upgrade, verify that both paths lead to the intended installation.

for command-path diagnostics, use trace:

```bash
node dist/cli/main.js wrap --format json --trace -- bash -lc "git status --short"
```

verify:

- normalized command/argv match expected command intent
- matched reducer is specific (not generic fallback for common commands)
- raw mode preserves full output:

```bash
node dist/cli/main.js wrap --format json --trace --raw -- <command>
```

for truncation-related debugging, verify both boundaries explicitly:

- reducer truncation: if output includes `... omitted ...` / `... lines omitted ...`, rerun with `--raw` first.
- capture truncation: if output includes `[tokenjuice: output truncated]`, rerun with a larger capture ceiling (for example `--max-capture-bytes 52428800`).
- do not treat these as the same failure mode; reducer bypass and capture-size tuning solve different problems.

## docs updates required in same PR

when adding a host integration, update:

- [README integration catalog](../README.md#harness-and-framework-catalog) for the setup route and integration mode
- [Logo sources](logos/README.md) for a verified, theme-safe mark; use a dash when no project mark is available
- [documentation index](README.md) for the per-host guide
- [support and verification](adapter-support-matrix.md) for test evidence and remaining acceptance work
- the per-host guide for configuration, lifecycle, and runtime requirements

Keep the quick start ahead of the complete catalog in the root README. Shared CLI and reducer behavior belongs in the [spec](spec.md).

## installed hook contracts and live acceptance

Run `pnpm test:hook-contracts` on Linux, macOS, or WSL. CI runs this script after
building the package. It installs into disposable homes, reads the generated
hook commands, invokes them through a shell, and executes rewritten commands.
No host CLI, model account, or developer config is required.

Coverage includes Codex feedback and fail-open limits, Qoder CLI result replacement, and the OpenCode V2 installed bundle.
Pre-tool contracts cover Claude Code, CodeBuddy, Cursor, Droid, and VS Code Copilot.
They check listing compaction, exact reads, raw bypass, complete failure streams, malformed input, and lifecycle behavior.
See `scripts/hook-contracts.mjs` for each host's assertions.

These are installed-hook integration contracts. Payloads are synthetic; they do
not prove that a host discovers the config, invokes a hook, accepts a rewrite,
or delivers compacted output to the model. The former `e2e:local` command was
renamed to `test:hook-contracts` to reflect that boundary.

Live acceptance must use a real host session in an isolated home/workspace and
record the host version, command, observed hook invocation, and model-visible
output. Check raw bypass and failing commands too. Instruction/skill integrations
also need evidence that the host loads the file and uses `tokenjuice wrap`.
Record missing credentials or unavailable hosts as unverified; a passing doctor
or a generated config snapshot cannot substitute for this evidence.

### OpenClaw plugin acceptance

Use the same OpenClaw and `@openclaw/tokenjuice` release for both inputs.
Run this from a built checkout with Node 26.12.1 or a newer supported version.
Keep native optional dependencies installed for your platform.

```sh
(
  set -eu
  fixture=$(mktemp -d)
  trap 'rm -rf "$fixture"' EXIT
  npm install --prefix "$fixture" --ignore-scripts --include=optional --no-audit --no-fund \
    openclaw@2026.12.16 @openclaw/tokenjuice@2026.12.16
  node scripts/openclaw-e2e.mjs "$fixture/node_modules/openclaw/openclaw.mjs" \
    "$fixture/node_modules/@openclaw/tokenjuice"
)
```

The fixture stages the published middleware with the checkout's built library
in a disposable home. Three `openclaw agent exec` sessions use the same loopback
model, commands and workspace. The first session establishes the baseline.
With the plugin enabled, the next model request must contain a shorter 80-file
listing and the same exact read, raw output and exit-7 failure. Disabling the
plugin must restore all four original results.

A sandbox must allow the local model server to listen on loopback and the
OpenClaw spawn broker to bind its Unix sockets. If OpenClaw reports
`tokenjuice failed during load`, the fixture stops before comparing listings.
Check the plugin error first.

This exercises local plugin loading through `plugins.load.paths` and direct
shell execution. Gateway installation, hosted providers and native Codex
shell tools are outside this check.

### Gemini CLI session acceptance

`node scripts/gemini-e2e.mjs /path/to/gemini` runs native Gemini CLI 0.74.0
against a loopback Gemini API endpoint. Baseline, installed and post-uninstall sessions
execute shell commands in a disposable trusted workspace with an isolated
`GEMINI_CLI_HOME` root. Assertions inspect follow-up model requests for listing
compaction, exact reads, Bash syntax independent of the login shell, raw bypass,
failure output and exit code 7. Native stream
statuses must remain unchanged: Gemini reports shell execution successful even
for nonzero command exit codes. A compacted success must not become a hook error.

The host trims edge whitespace; exact reads match its baseline result. Raw results
match except for the volatile native process-group footer ID. The fixture uses
native `--skip-trust` and `--allowed-tools run_shell_command` only in its disposable
environment. The hook rewrites `BeforeTool` input without granting permission.
No real credentials are passed through; remote provider availability and model
reasoning remain outside this test.

### Qwen Code session acceptance

`node scripts/qwen-e2e.mjs /path/to/qwen` runs Qwen Code with a disposable trusted
home/workspace and a loopback OpenAI-compatible endpoint. CI pins 0.30.3. The real
host runs the same commands before installation, with the hook installed and
after removal, then sends their results to the local model endpoint. Assertions cover listing compaction, exact reads,
raw bypass, failure output, and native failure flags and exit status. Qwen Code
normalizes line endings and trims trailing whitespace. Exact reads must match
the baseline host output. Raw results must match apart from the process group ID.

The fixture uses native `--allowed-tools run_shell_command` in its disposable
project. The hook supplies only `updatedInput` and leaves permission policy to
Qwen Code. Reinstalling migrates tokenjuice's legacy context-only `PostToolUse`
entries to `PreToolUse` wrapping. No remote model credentials are passed through;
remote provider availability and model reasoning quality remain outside this test.

### OpenCode session acceptance

`node scripts/opencode-e2e.mjs /path/to/opencode` runs the real host with an
installed plugin and disposable home/workspace. CI pins OpenCode 1.19.6. A
loopback OpenAI-compatible fixture endpoint requests real bash commands and
checks the tool results in the host's next model request: listing compaction,
exact file bytes, raw bypass, and failing-command output and exit status.
The host model endpoint is local; no model credentials are passed through.
CI passes `--prepare-plugin` after the executable path. This installs the
matching `@opencode-ai/plugin` SDK with npm lifecycle scripts disabled in the
disposable configuration directory before starting the timed session.
Without that flag OpenCode handles the SDK installation during startup.

This test covers host discovery, plugin initialization, shell execution, and
model-visible delivery. It does not validate remote model-provider availability
or model reasoning quality. The exported plugin must be an async initializer,
as described in the [OpenCode plugin contract](https://opencode.ai/docs/plugins/).
Reinstall and restart OpenCode after upgrading from an installation that exported
an unsupported `{ id, setup }` object; doctor reports that older format as a warning.

### oh-my-pi session acceptance

`node scripts/omp-e2e.mjs /path/to/bun /path/to/omp/dist/cli.js` runs OMP 19.8.6
with Bun 1.5.0 against a loopback model endpoint. It uses the native plugin
manager to link the built package, check it, disable, re-enable and uninstall it.
Fresh sessions verify noisy compaction, exact/raw output and complete exit-7
failures in follow-up model requests. Observer extensions verify unchanged
native metadata and replay traces before and after Tokenjuice. The isolated
fixture disables OMP's built-in shell minimizer; no real credentials are passed.
See the [OMP guide](omp-integration.md) for the supported scope.

### MiMo Code session acceptance

`node scripts/mimo-e2e.mjs /path/to/mimo` runs native MiMo Code 0.1.18 with an
isolated home, config directory and Git workspace. CI verifies the official
Linux x64 archive digest. A loopback OpenAI-compatible endpoint requests fixed
Bash commands in baseline, installed and uninstalled sessions. Assertions check
the actual next model request for 80-file Git status compaction, exact CRLF and
trailing blank lines, unchanged inventory/raw output, and all 160 failure lines,
stderr and exit status 7. Native JSON output and metadata must stay coherent.
Uninstall restores baseline output and preserves an unrelated custom hook.

The fixture enables Bash permission for its fixed commands in the disposable
workspace, disables updates, telemetry and model catalog downloads, and uses no
real credentials or user settings.
Desktop/embedded contexts, other platforms and versions, remote providers and
interactive permission modes need separate acceptance.

### Pi session acceptance

`node scripts/pi-e2e.mjs /path/to/pi` runs Pi in a disposable workspace.
CI pins `@earendil-works/pi-coding-agent@1.10.0` and passes its
`dist/bundle/cli.js` entry. A local OpenAI-compatible provider requests
five Bash commands before installation, with the extension installed and
after removal. Each model request must include the preceding tool results
in order, with earlier results unchanged.

The extension shortens an 80-file listing and uses Pi's full-output file
to count 2,100 entries even when Pi truncates its own result. The fixture
checks exact file bytes, raw output, failure text, exit status 7 and Pi's
error flag. Removing the extension must restore the baseline, including
Pi's own truncation notice.

Pi runs offline with isolated settings and automatic extension discovery.
Remote providers and model choices remain outside the fixture.

### Claude Code session acceptance

`node scripts/claude-e2e.mjs /path/to/claude` runs the native CLI with a disposable
home/workspace and a loopback Anthropic-compatible endpoint. CI pins Claude Code
2.1.353 through `@anthropic-ai/claude-code-linux-x64`. The fixture isolates
Claude’s own temporary directory, disables nonessential traffic and updates,
and uses a dummy token for the local endpoint.

Three sessions execute real Bash tools before install, with the hook installed
and after uninstall. The endpoint inspects each result in the next model
request. Only the installed session should shorten the 80-file listing.
The exact read, raw bypass and failed command must match the unhooked
results, including all 80 failure lines, stderr, exit code 7 and error flag.
Comparing to the native response accounts for Claude’s whitespace handling
and context reminders. After removal, the fixture checks the original user
settings, disabled doctor status and full baseline results in a fresh session.

This validates settings discovery, hook execution, command rewriting, and
model-visible delivery. It does not validate remote provider availability or
model reasoning quality.

### CodeBuddy session acceptance

`node scripts/codebuddy-e2e.mjs /path/to/codebuddy` runs three real CLI sessions in
an isolated workspace with its own home directory. The last session checks that
uninstalling the hook restores every baseline result except the wall time. CI pins
`@tencent-ai/codebuddy-code@2.191.3`. A custom model in `models.json` points to a
loopback OpenAI-compatible endpoint; no account credentials are passed through.
Telemetry, error reporting, automatic updates, and the built-in marketplace are
disabled for the fixture.

The endpoint requests real Bash commands and checks their results in subsequent
model requests: listing compaction, exact file bytes, raw bypass, and failing
command output and exit status. The script also checks native exit/failure
metadata in the CLI event stream. CodeBuddy wraps stdout/stderr/status in text
and appends a reminder when a hook changes input; exact reads are checked inside
the native stdout envelope. Raw and failure comparisons check every byte of
the baseline envelope except its variable trailing `Wall Time` duration. The
failure case also requires the native reminder after the duration.

The installed hook returns `hookSpecificOutput.updatedInput`; the pinned CLI
silently ignores `modifiedInput`. Permission decisions remain with CodeBuddy.
This validates config discovery, hook execution, command rewriting, and
model-visible delivery, rather than remote provider availability or reasoning.

### Droid session acceptance

`node scripts/droid-e2e.mjs /path/to/droid` runs the native CLI in a disposable
home/workspace. CI pins `droid@1.35.0`. A custom model in `settings.json` points
to a loopback OpenAI-compatible endpoint; no account credentials are passed
through. Automatic updates are disabled and `DO_NOT_TRACK` is set.

The endpoint requests real Execute commands before installation, with the hook
active and after removal. Each result must reach the next model request.
The test checks listing compaction, exact
file bytes including whitespace, raw bypass, and failing-command stdout,
stderr and exit status. Native tool events must retain their success/error
flags and agree with the results delivered to the model. The test matches each
Execute command to its native call ID before checking its result. Droid appends a
process-exit marker; the exact-read assertion keeps that native envelope.

The fixture also checks that Low and Medium autonomy reject the rewritten
command before execution. Droid 1.35.0 requires High autonomy for this input rewrite, so the
installed session uses `--auto high` with only fixed disposable-fixture
commands. The hook does not grant permission and the fixture does not disable
host permission checks. This validates config discovery, hook execution,
command rewriting and model-visible delivery; remote provider availability
and model reasoning remain outside this fixture.

## qualify the support claim

Use [adapter support and verification](adapter-support-matrix.md) to distinguish
file validation, installed-process contracts and real-host/model-request proof.
A managed file passing doctor does not establish host discovery or execution.
Preserve structured values, status, stderr, downstream policy decisions and raw
escape hatches. If a host returns structured output and content projections,
update both coherently or leave the result unchanged.

For skill-only products, use documented discovery paths or manual import. Probe
dependencies inside the actual tool environment; do not infer a cloud or VM PATH
from the desktop. Keep personal import separate from marketplace publication.
For versioned plugin APIs, qualify each API and loader separately.
