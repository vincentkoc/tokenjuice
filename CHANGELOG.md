# Changelog

## Unreleased

- Keep Claude Code compound commands, shell builtins and native command-resolution failures in the host shell, prefix only resolvable POSIX executables for compaction, and retain readable labels when Bash input has no description.

- Keep Ante's automatic instruction-file edits inside the selected project. Refuse inherited shared instructions instead of modifying or hiding them, and accept an explicit CLI instruction path for intentional shared-file management and cleanup of older installs.

## 0.12.2 - 2026-12-31

- Keep JavaScript hooks generated with Homebrew Node working across upgrades by recording the matching formula’s stable runtime path. Reinstall an existing Codex hook with `tokenjuice install codex`.
- Update the minimatch dependency override to 11.0.25.

## 0.12.1 - 2026-12-28

- Publish the standalone DeepSeek Harness package through npm trusted publishing from GitHub Actions.

## 0.12.0 - 2026-12-28

- Update Release Drafter to v8 and preserve pull request titles, links and authors in generated release notes.
- Skip standalone native host jobs on verified documentation-only pull requests. Keep quality, audit and packaging checks on every PR and run the full suite on main.
- Count and sample long model inventories from Ollama while preserving errors and unfamiliar output.
- Keep OpenSCAD render times and mesh statistics while dropping internal cache counters from successful STL renders.
- Count and sample long Bun build artifact lists while preserving errors, metadata output and unfamiliar lines.
- Shorten Arduino CLI board catalogs and AVR compile traces while keeping board IDs, memory use and diagnostics.
- Add README badges and full translations in Simplified Chinese, Japanese, Korean, Spanish, French, German and Russian.
- Keep the PrusaSlicer G-code output path while dropping routine slicing progress.
- Count paths from `find`, `/bin/find` and `/usr/bin/find` even when a permission error hides part of the listing. Keep command output, custom formats and NUL-separated paths intact when using `-exec`, `-execdir`, `-ok`, `-okdir`, `-printf` or `-print0`.
- Speed up `stats --by-source` on pages with many different sources by grouping entries once and sharing the calendar formatter.
- Speed up character counting for ASCII command output while preserving Unicode graphemes and CRLF handling.
- Keep all JSON records and listed test names from `go test -json` and `go test -list`.
- Summarize Yosys default synthesis logs while keeping cell statistics, check results and warnings.
- Preserve complete Node.js test reports, including TAP output and explicit reporters.
- Shorten MicroPython file listings from mpremote's fs ls command while keeping errors and combined actions intact.
- Warn when a Copilot CLI or Copilot agent hook uses a different Tokenjuice package. Leave bare repository commands for the agent's own PATH to resolve.
- Flag mismatched hook packages for Cline, Codely CLI, Droid, Gemini CLI, Qwen Code, Qoder CLI and Snow CLI. Include the paths checked in doctor JSON and keep configuration errors separate from version warnings.
- Check the installed Tokenjuice versions behind both launchers in Claude Code, CodeBuddy, Cursor, Devin, Empryo, ZCode and VS Code Copilot.
- Warn when the configured Codex hook points to a different Tokenjuice package version, even when the launcher path still matches.
- Check the separate `--wrap-launcher` path during hook diagnosis so a missing wrapper is visible even when the pre-tool hook can start.
- Report a Homebrew pin only when a Tokenjuice launcher uses a versioned Cellar path. A Homebrew Node runtime alone no longer hides a hook command mismatch.
- Document and verify Microsoft Copilot SDK 2.x session hooks alongside GitHub Copilot SDK 1.x.
- Explain how to retain failed command output in the project guidance installed by `tokenjuice install agents-md`.
- Exclude AppleDouble files and extended attributes from CLI tarballs built on macOS.
- Speed up Linux package checks in CI by using the checksum-pinned nFPM release binary.
- Update pnpm and Vite, refresh build dependency overrides, and align the Python publish job with the current Node setup action.
- Support DeepSeek Harness `0.3.0-rc.3` and `0.3.0-rc.4` alongside `0.2.2-alpha.2`. Check native output again after removing the plugin.
- Support the native Bash compaction plugin on DeepSeek Harness `0.4.0-rc.1`.
- Build and publish a standalone DeepSeek Harness plugin alongside the TokenJuice CLI.
- Preserve verified OMP 19 timing notices when compacting successful Bash results and leave incomplete output untouched.
- Restore only the Pi extension replaced by the current install. Leave unrelated backups alone and stop if the recorded copy has changed.
- List available hosts and aliases from the CLI registries, including Empryo and SoulForge. Keep retired hooks visible for diagnosis and removal only.
- Preserve repository file reads through `git show`, `gh api` and `ghx api`, including JSON content and decoded blobs.
- Keep language totals and the project total together in long per-file Tokei reports.
- Preserve edited JetBrains AI Assistant and Zencoder rules and stop if the original backup is missing.
- Match Java main classes and runnable JAR names in rules. Count `argv0` aliases once so a generic executable list cannot outweigh a specific launch target.
- Summarize clean SANY parser and PlusCal translation logs. Keep semantic errors even when SANY exits successfully.
- Keep the seed, final verdict and state counts for completed TLC searches. Preserve counterexamples and tool-mode output.
- Keep module locations, prover availability and proof totals from `tlapm`. Preserve failed obligations and tool output.
- Keep TLAPM locations, prover notices and totals together. Preserve Apalache predicates, bounds and output paths when summaries reach the inline limit.
- Show the final job count for successful `lake build` runs. Keep warnings, failures and logs missing the completion message intact.
- Shorten repeated Lean unused-variable hints and `leanchecker` replay logs. Preserve evaluated values, machine-readable output and proof diagnostics.
- Condense repeated `lake test` compiler traces and `lake lint` notices about inactive environment linters. Preserve custom test output and unrecognized driver commands in both test and build logs.
- Show Apalache verification bounds, predicates and output locations. Keep counterexample and solver diagnostics intact.
- Condense passing Quint tests and successful simulations. Keep the invariants, trace statistics and reproduction seed, and preserve failing traces.
- Keep Quint simulation and verification verdicts with the replay seed. Preserve each test total on short summaries.
- Preserve edited LeanCTL project instructions on uninstall and stop when the recorded backup is missing.
- Summarize completed Quint checks with TLC. Preserve counterexamples, frontend diagnostics and compiled TLA+ or JSON output.
- Read current Codex hook segments in the log analyzer, flag partial data and add `--hooks-only` for audits without session access.
- Preserve earlier backups when updating standalone Codex hooks. Leave unchanged reinstalls and repeated removals alone.
- Stop Codex hook updates if the shared renderer is missing. This prevents duplicate hooks and hooks returning after uninstall.
- Count dependency rows in plain `cargo tree` output. Keep formatted and inverted trees intact.
- Use Cargo’s finished profile line for clean builds, checks and Clippy runs. Preserve warnings, errors and machine-readable messages.
- Count test names in `cargo nextest list`. Keep JSON, verbose listings and build diagnostics intact.
- Restore OpenCode V2.5 compaction for successful foreground shell results while preserving exit status, timing, incomplete output and failures.
- Restore the original Aider, Continue and Windsurf files on uninstall. Keep unrelated files and local edits, and skip unchanged reinstalls.
- Keep existing OpenCode plugin backups and skip rewriting an unchanged plugin on reinstall.
- Summarize Git LFS inventories with local content and keep pointer-only entries and JSON intact.
- Let rules keep complete results for machine-readable flags, failed or partial runs, missing completion messages and unexpected lines in otherwise successful logs.
- Keep the job count in short Lake summaries. Rules can use `filters.keepOnOverflow` to keep complete lines on overflow. Search results retain their context when they fit.
- Add failure-preserving wrapping guidance for Kilo CLI and verify the workspace rule throughout installation and removal.
- Restore replaced Kilo workspace rules, keep prior config references and use numbered backups for config edits.
- Protect TLC verdicts, state counts and replay seeds, SANY source paths and PlusCal filenames from clipping.
- Clarify which project files Agentloom updates and where agents.ge leaves its rules after sync.
- Explain how project trust and shell version selection affect Mistral Vibe when checking the installation.
- Check the local instruction declaration, order and filename conflicts for Agent Layer 1.x before install and removal, including explicit paths and directory aliases for the managed file.
- Restore project skills replaced by Baz, Blackbox, Blocks, Clawdbot, Ona and Stagewise installs. Preserve later edits and earlier backups.
- Save changed Devin project hooks to the next available backup and leave earlier copies untouched.
- Preserve edits to Coder, ECA, Elyra, nanobot and pi-go skills. Keep the installed skill if its recorded backup is missing.
- Keep edited mcp-agent definitions intact. Stop an upgrade or uninstall if the recorded backup is unavailable.
- Count only emitted Codex rewrites toward net character savings in the log analyzer, and report events without usable sizes separately.
- Count and sample plain `go list` package paths. Preserve formatted, JSON and module output.
- Keep command output from `find`, `fd` and `fdfind` intact through `env` and shell wrappers. Preserve custom formats and detailed listings from `find -ls` and `fd -l`.
- Keep local edits to Docker Agent, SWE-agent and mini-SWE-agent files. Restore the original through mini-SWE-agent’s XML to JSON upgrade.
- Shorten Deno check, lint, format-check and passing test logs. Preserve test output, failures and format diffs.
- Use the same command family in the Codex last-event snapshot and history, omitting the full shell command from both.
- Keep Oxfmt’s check result and configuration notices. Shorten long Knip unused-file inventories while retaining counts and hints.
- Keep command arguments out of artifact statistics, including the command selected during rule matching.
- Keep top-level names and native totals in long `tree` listings. Preserve JSON, XML, links and errors.
- Count simple one-column `eza` listings without shortening long-format output or errors.
- Count one-character filenames in `ls`, `fd`, `fdfind`, `rg --files` and `git ls-files` output.
- Restore replaced Bito guidelines on uninstall. Keep the config reference when the guideline has local edits or its backup cannot be verified.
- Keep the verdict for clean Ruff and ty checks, including `uv run`. Preserve diffs, findings, fixes and structured output.
- Preserve previous Claude Code settings backups and skip the write when the installed hook already matches.
- Use the Vite 8.4.1 development dependency already pinned in the manifest. Remove the older override that forced Vitest to use 8.3.5.
- Preserve existing hook backups for Copilot CLI, Copilot agent and VS Code Copilot. Reinstalling unchanged hooks leaves the files alone.
- Keep unchanged stderr output byte-for-byte in `wrap`, including the original line ending, and measure the text actually emitted.
- Preserve NUL-separated paths from `find`, `fd`, `fdfind`, `rg --files` and `ls`, including filenames that contain newlines.
- Keep existing Codely CLI settings backups during install and removal. Skip the write when the hook already matches.
- Preserve edited Aether prompts and their settings. Check the recorded prompt backup before updating any agent references.
- Preserve earlier Cursor hook backups on reinstall. Skip rewriting an unchanged hooks file.
- Preserve `wrap --raw` and `wrap --full` in post-tool hooks when a local build runs from `dist/cli/main.js` in a differently named checkout.
- Trim verbose `golangci-lint run` progress. Retain the active linters, issue count and elapsed time on clean runs.
- Match command rules in the Open WebUI export. Restore the original tool when removing an unchanged export. Keep local edits and check the recorded backup before restoring it.
- Keep earlier CodeBuddy, Droid and ZCode settings backups and avoid replacing an unchanged hook file.
- Restore replaced Agent Layer, Agentloom, agents.ge, AgentsMesh and Kiro instructions on uninstall. Keep unrelated files and local edits.
- Keep previous Gemini CLI and Qwen Code settings backups when updating hooks. Skip unchanged installs.
- Match exact command prefixes with `argvPrefixes` in built-in, project and user rules, including nested subcommands such as `uv run ruff check`.
- Add beta Tuanjie Codely CLI `BeforeTool` wrapping for shell commands, with installer, diagnostics and removal support.
- Summarize clean mypy, Pyright and basedpyright output while keeping notes, warnings and type errors intact.
- Count dependency rows in plain `uv tree` reports. Preserve JSON, inverted trees, diagnostics and failed runs.
- Keep mixed GitHub CLI JSON results intact when an error or unrecognized record would otherwise disappear. Preserve branch commit metadata.
- Preserve JSON output, exception details and exit codes in mini-SWE-agent observations. Show retry guidance only when text is omitted.

## 0.11.3 - 2026-12-02

- Add a MiniMax Code plugin for native foreground Bash input wrapping, managed through the host's local plugin catalog, with native headless lifecycle and model-visible output coverage for `0.7.2`.
- Add an oh-my-pi native package extension for eligible successful Bash output; verify native package lifecycle, model-visible output and preserved replay metadata with OMP 18.20.0.
- Add a pinned Snow CLI native acceptance fixture for exit-1 replacement, model-visible results and uninstall.
- Add a Snow CLI afterToolCall integration that compacts successful local terminal results while preserving failure output and native status.
- Add a beta MiMo Code file hook for successful Bash output, preserving failed, truncated, raw and exact-read results, with native Linux x64 CLI 0.1.17 acceptance coverage.
- Add a native OmO extension for completed root Bash output, including native text-only results and matching structured results; qualify the standalone launcher against a local model fixture.
- Add a native OpenHanako / HanaAgent result plugin for completed successful shell output, preserving execution metadata and bypassing partial or interactive results. A pinned Linux app-core fixture verifies native plugin permission gates and model-visible output; desktop and PTY acceptance remain unqualified.
- Add project-local Empryo / SoulForge pre-tool wrapping with preserved shell inputs, shared failure handling, and owned-hook lifecycle commands.
- Qualify Empryo / SoulForge 2.20.25 native hooks and model-visible output with an isolated CLI fixture; document the host's failure-output limits.
- Add ZCode native pre-tool Bash wrapping with configuration lifecycle checks, full input preservation, and native model-visible acceptance for the pinned macOS agent.
- Add a QwenPaw workspace skill package with explicit-agent import, dependency checks and failure-preserving command guidance.
- Add a Paimon guidance skill with native discovery paths, isolated lifecycle commands and failure-preserving wrapping.
- Add a Mister Morph guidance skill with native discovery paths, isolated lifecycle commands and failure-preserving wrapping.
- Add a Shelley guidance skill with native discovery paths, isolated lifecycle commands and failure-preserving wrapping.
- Add fx project instruction guidance with isolated lifecycle management and explicit workspace selection.
- Add Craft Agents guidance skills with explicit workspace selection and safe install, doctor, and uninstall commands.
- Add AtomCode project guidance skills with safe install, doctor, and uninstall commands.
- Add nanobot workspace skill guidance with custom workspace selection and restorable installation.
- Add Muse Code project skill guidance with owned-file install, doctor and uninstall commands.
- Add a project-local miniQ guidance skill with install, doctor and uninstall commands.
- Add a beta DevEco Code native Bash-result plugin with owned-file lifecycle and successful, complete-output checks.
- Add an Alma native plugin for foreground Bash wrapping on macOS and Linux, verified on Linux Alma Server 0.4.1176.
- Preserve make and Docker build failure diagnostics, exact lockfile reads, and machine-readable Git status and NUL-separated inventories.
- Keep OpenClaw shell output when the final compaction notice would erase the savings, and record savings against what was delivered.
- Remove unreliable result counters from npm, pnpm, yarn and bun test wrappers; keep runner totals and failure diagnostics.

## 0.11.2 - 2026-11-19

- Point the wrap footer at the stored-output command only when one is shown.

- Resolve npm's `tokenjuice.cmd` shim on Windows in the Python bridge used by Hermes, LangChain and FastMCP, and log one warning when the CLI cannot start, exits nonzero, times out or returns an invalid response instead of failing silently.

## 0.11.1 - 2026-11-18

- Keep compacted OpenClaw exec text and its structured `aggregated` projection in sync, including the compaction notice, without retaining a duplicate raw body.

- Add isolated delivered-output token benchmarks, including host envelopes and expansion, plus exact JSON lexical-preservation regressions.

- Apply install success shortcuts only to successful, fully recognized output; preserve extra warnings, vulnerability summaries and failed lifecycle output.

- Preserve every search match and full matching rows when the complete formatted result fits the requested inline budget.

- Preserve TypeScript diagnostic continuations and pytest traceback file locations for non-assertion exceptions.

- Replace placeholder client logos with sourced brand assets in uniform, theme-safe tiles; document provenance and leave unverified marks blank.

- Mark rule-based line filtering and output replacement as compaction so omitted content is not reported as an unchanged result.

- Restore one complete README harness table, including framework adapters, desktop/manual routes, and explicit integration modes.

- Make recovery commands include custom artifact directories and clearly label incomplete captures.

- Lower allocation in text clipping and command analysis without changing compaction output.

- Preserve diagnostic lines from the middle of failed generic logs, with nearby context and explicit omission markers.

- Store telemetry command-family fixtures sequentially so a brief metadata-segment lock retry does not fail the test.

- Measure complete text-mode wrapper output before accepting compaction, include recovery and tee overhead in statistics, and retain negative savings for expanded output.

- Include the complete Codex observation envelope in savings admission and stored statistics; keep original output when formatting removes the savings.

## 0.11.0 - 2026-11-08

- Preserve OpenClaw Code Mode tool results by excluding JavaScript command aliases from shell-output compaction.


- Document PyPI installation for the published Python framework adapters.

- Build licensed Python wheel/source distributions, test native framework adapters from the installed wheel, and add manual PyPI trusted publishing for reviewed main commits.

- Add a self-contained Hermes source plugin with a version floor for exact-commit catalog installations; verify source and bundled plugin lifecycles in CI.

- Qualify T3-managed OpenCode V2 servers with native plugin install/uninstall, custom configuration propagation and model-visible result checks in pinned Linux CI.

## 0.10.0 - 2026-11-01

- Qualify native T3 custom Claude instances with automatic hook install/uninstall, configuration propagation and model-visible tool results in pinned Linux CI.

- Qualify explicit wrapping through a native T3 custom Codex instance with isolated model-request checks and pinned Linux CI.

- Qualify Ante `0.3.1` native instruction loading and model-visible tool results with isolated, credential-free sessions and pinned Linux CI.
- Document every installer target and alias with its verification level, including native acceptance gaps and external-product boundaries.

### Fixes

- Reject directory-valued JavaScript hook paths and apply the non-executable script exemption only to regular files invoked through Node; share the check across hook doctors.

- Skip directories and directory symlinks when selecting hook launchers or host shells, preserve executable file symlinks, and report configured directory launchers as broken.

### Features

- Add native Hermes terminal transforms, Copilot SDK hooks, LangChain sync/async middleware, Mastra tool-result processors, and FastMCP proxy middleware over the shared reducers, with bundled Python adapters and native runtime verification.

## 0.9.0 - 2026-11-01

Requires **Node.js 22 or newer** across npm, Homebrew, and Linux packages.

### Fixes

- Enforce Node.js 22 minimum dependencies in DEB and RPM packages and verify built package metadata in CI and before release publication.

- Verify the extracted release launcher and locally installed npm package before publication, including compaction, exact/raw reads, complete failure streams and library exports.
- Put the README quick start before the adapter catalog, add a complete docs index, remove stale automatic-install examples, and align contributor and release instructions with current checks.

- Verify Crush skill discovery, on-demand loading and model-visible wrapped output through pinned native CLI sessions, including disabled skills, custom-skill restoration, raw bypass and complete failed output.

- Verify Goose hint discovery and model-visible wrapped output through pinned native CLI sessions, including filename overrides, uninstall, raw bypass and complete failed output.

- Ignore non-object pre-tool payloads in Claude Code, CodeBuddy, Cursor, Devin and VS Code Local hooks; share wrapper detection so absolute raw commands are not wrapped again and Node subcommand arguments are not misidentified.

- Preserve failed-command stdout/stderr in automatic pre-tool wrappers and validate complete 80-line failures through native Claude Code, CodeBuddy, Droid, Gemini CLI and Qwen Code model requests.
- Silence obsolete Droid and Qwen Code post-tool handlers, removing duplicate additive summaries, diagnostics and artifact writes; retain reinstall migration to pre-tool wrapping.

- Require proven shell exit 0 before Copilot coding-agent compaction, share the CLI result compactor, preserve completion metadata and validate the repository hook through real local CLI sessions without claiming cloud acceptance.
- Retire OpenHands additive hook compaction, preserve scoped cleanup for both supported configuration formats, and keep stale hooks silent.

- Replace the undiscovered Cline additive hook with native pre-tool batch wrapping, preserve complete failed-command streams with opt-in `--keep-failures`, migrate owned legacy scripts, and validate real CLI 3.0.74 sessions.
- Retire Command Code additive hook compaction, preserve scoped legacy cleanup and custom hooks, and document the native 1.88.2 authentication blocker without claiming host E2E coverage.

- Match native Copilot CLI Bash hooks, require proven shell exit 0 before compaction, and preserve completion metadata outside output summaries; verify real 1.0.105 model requests and remove obsolete synthetic fixtures.
- Retire additive Mux/Xum automatic compaction, keep legacy hook cleanup and silent handlers, and qualify explicit wrapping against the published Xum CLI.

- Retire community Grok CLI additive hook compaction, retain scoped legacy cleanup, and validate explicit wrapping against the actual packaged standalone runtime.
- Validate OpenCode V2 plugin discovery and model-visible shell-result replacement with native v2.0.18 baseline/installed sessions, including exact reads, raw bypass and complete failure metadata.

- Retire Kimi automatic compaction because current observation-only hooks cannot replace model output; preserve legacy cleanup and validate explicit wrapping with native Kimi Code CLI 2.4.1.
- Preserve original Codex Bash results when hook payloads omit exit status, avoiding duplicate summaries and lost failure metadata; replace eligible status-bearing results through supported hook feedback and add native 0.166.0 acceptance coverage.

- Route Gemini CLI shell commands through pre-tool wrapping so compacted successes retain native status; migrate legacy result-blocking hooks and honor `GEMINI_CLI_HOME`.
- Keep Qwen Code shell wrapping on native Bash instead of the login `SHELL`, preserving Bash commands for fish and other non-Bash login shells.

- Document Droid 1.1.0's High autonomy requirement for headless pre-tool command rewrites, verified through native sessions.
- Route Qwen Code shell commands through pre-tool wrapping so compacted output reaches the model; migrate legacy context-only hooks on reinstall and verify native sessions in CI.

- Send CodeBuddy pre-tool command rewrites through the runtime-supported `updatedInput` field so installed hooks compact Bash output.
- Add QoderWork terminal guidance skill installation, diagnostics and owned-file removal at its documented user skill path.
- Add explicit OpenCode V2 plugin directory installation, diagnostics and owned-file removal without changing the V1 target.

- Document the external OpenClaw plugin installation step before enabling it, replacing the outdated bundled-plugin instructions.
- Add a Qoder CLI native-hook lifecycle API with synchronous Bash replacement, scoped removal and configuration diagnostics.

- Enforce input byte limits while reading CLI files, Mux hook JSON, and Pi/OpenCode full output, including files that grow during a read.
- Keep source normalization, shell flag matching, and hook configuration parsing responsive on long or malformed input.
- Parse guarded setup commands from hook input without regular-expression backtracking.
- Add Antigma Ante project instruction installation, doctor and uninstall, preserving the active CLAUDE.md fallback where applicable.

- Export an OpenCode plugin initializer accepted by the host loader, restoring shell-output compaction; warn when an older plugin needs reinstalling.
- Honor explicit `tokenjuice wrap --raw` / `--full` bypasses in shared post-tool compaction.
- Droid install, doctor and uninstall respect existing standalone hook files and their unwrapped event-map format.
- Add the Qoder synchronous post-tool runtime entrypoint for compacting successful foreground Bash output while preserving its response envelope.

- Preserve exact file-read output through pre-tool hook wrapping without appending an extra newline.
- Route Droid Execute commands through pre-tool wrapping so compacted output replaces noisy terminal output; migrate legacy tokenjuice post-tool entries on reinstall.
- Publish Mux hook updates atomically from checked file snapshots, preserve executable permissions, and reserve backups without overwriting concurrent files.

- Keep the community Grok CLI hook fail-open when its JSON input is null, an array or a primitive.

- Warn when the visible Goose context filename configuration excludes installed `.goosehints`, and document its Developer extension prerequisite.

- Expose native Qoder CLI hook installation, doctor and uninstall as `qoder-cli`, retaining the existing `qoder` instruction target.
- Add a DeepSeek Harness native Bash post-execute plugin that compacts model-facing content while preserving canonical values and downstream policy decisions.
- Package the DeepSeek Harness runtime as a self-contained, version-pinned Cordis bundle with native profile activation guidance.
- Add a separate OpenCode V2 shell-result runtime with coherent structured/content replacement and failure-preserving guards.
- Add QwenWork guidance skill installation, diagnostics and owned-file uninstall at its documented user skill path.

### Maintenance

- Avoid false Goose native-test failures from stdout/stderr arrival order while checking complete failed output and exit status.

- Record Qoder CLI 1.1.81 startup checks, account/catalog prerequisites and the exact remaining native replacement acceptance procedure.
- Qualify DeepSeek Harness 0.2.2-alpha.2 native profile activation and model-visible Bash results through an isolated loopback fixture, including exact/raw output and complete failed-command preservation.

- Update the contributor and CI package manager to pnpm 10.34.9 and read the CI version from `package.json`.
- Publish adapter support modes, automated evidence and remaining host-acceptance steps; distinguish OpenCode V1/V2 setup in T3 guidance.

- Pin third-party GitHub Actions to verified commit SHAs so mutable tags cannot replace CI or release code.
- Document T3 Code provider configuration boundaries and verification requirements.

- Audit dependencies weekly and on pull requests, validate Node.js 22/24/26, and patch the development-tool minimatch denial-of-service advisory.
- Scan JavaScript, TypeScript, and GitHub Actions workflows with CodeQL on pull requests, main pushes, and a weekly schedule.

- Document QClaw migration to WorkBuddy and the boundary between account migration and tokenjuice host support.

- Provide a portable WorkBuddy desktop guidance skill with localized metadata and explicit manual-import/runtime verification steps.
- Provide a portable Doubao Work terminal guidance skill and document personal import, archive layout and execution verification.
- Provide an AutoClaw skill-creation workflow with explicit command capability and runtime dependency checks.
- Distinguish Grok Bot cloud skills, Grok Build passive hooks and the community Grok CLI; provide a copyable cloud terminal workflow.

### Breaking changes

- Require Node.js 22 or newer (`engines.node` is now `>=22`). Node.js 20 reached end of life in April 2026.

## 0.8.5 - 2026-09-15

### Fixes

- Preserve symlinked Claude Code, CodeBuddy, and Droid settings targets and file permissions when installing or removing hooks. (#232)

## 0.8.4 - 2026-09-13

### Fixes

- Honor the statistics opt-out for Droid hook diagnostics and keep diagnostic write failures from failing hooks or duplicating their responses. (#230)
- Bound metadata and Codex hook telemetry with retained, size-capped JSONL segments; support paged stats reads and a complete statistics opt-out without migrating or deleting legacy sidecars. (#228)
- Preserve JSON, instruction files, database schemas, non-zero failures, combined stdout/stderr, and JSON-string exit status in the Codex hook contract. (#228)
- Register Codex hooks through the shared `codex-hooks` renderer when available, preserve unrelated commands in standalone matcher groups, and reject mixed-group renderer migration before mutation. (#228)

### Maintenance

- Update Vitest from 4.1.9 to 4.1.11. (#229)

## 0.8.3 - 2026-09-04

### Features

- Add a beta Grok Bot project-guidance integration through a Cursor-format `.cursor/rules/tokenjuice.mdc` rule with `alwaysApply: true` metadata. (#222)

### Fixes

- Sync the canonical Homebrew tap from the published Tokenjuice release. (#225)
- Generate strict-audit-compatible Homebrew formulas with verified local checksums, support explicit published-tarball recovery, and leave tap publication to the target repository workflow. (#226)

## 0.8.2 - 2026-09-04

### Fixes

- Let Codex hooks fail open without adding context when tool responses or hook input exceed safety limits. (#211)
- Pin Codex JavaScript launchers to a verified Node runtime and report duplicate, missing, non-executable, runtime-skewed, and package-skewed hook commands. (#213)
- Clarify CodeBuddy hook activation after external settings changes and keep doctor claims limited to persisted configuration. (#208)
- Rank per-source stats by observed cost and clarify missing source metadata. (#223)
- Preserve quoted commands and Windows paths when wrapping POSIX shell payloads. (#219)
- Keep installed Codex hooks omission-policy neutral while honoring runtime environment policy. (#218)
- Keep Codex compaction feedback inert and omit recovery references for non-authoritative rewrites. (#214)
- Keep raw and full command output available when optional telemetry storage is unavailable. (#216)
- Collapse oversized repeated-emoji banners in generic fallback summaries while preserving raw and no-omission output. (#220)
- Render successful generic error and warning counters as neutral mentions. (#221)

### Maintenance

- Isolate the test suite from local environment state. (#217)

## 0.8.1 - 2026-06-18

### Fixes

- Harden ownership detection, restoration, and malformed marker handling for beta host integrations.
- Build release artifacts from explicit tags and validate Homebrew tap release-tag input.
- Make `pnpm build` portable across supported Node platforms.

## 0.8.0 - 2026-05-25

### Features

- Add a beta Agent Layer source-instruction integration.
- Add a beta AdaL CLI instruction integration.
- Add a beta Aether prompt-source integration.
- Add a beta aictl project-prompt integration.
- Add a beta AI Memory Protocol RST-memory integration.
- Add a beta AgentInit source-instruction integration.
- Add a beta Agentlink source-instruction integration.
- Add a beta anywhere-agents source-instruction integration.
- Add a beta Amazon Q Developer CLI workspace-rule integration.
- Add a beta Agentloom source-rule integration.
- Add a beta agents-cli shared-memory integration.
- Add a beta AGENTS.md instruction integration.
- Add a beta agents.ge source-rule integration.
- Add a beta AgentsMesh source-rule integration.
- Add a beta Baz workspace-skill integration.
- Add a beta Bito custom-guidelines integration.
- Add a beta Blackbox CLI workspace-skill integration.
- Add a beta Blocks repo-skill integration.
- Add a beta Clawdbot workspace-skill integration.
- Add a beta IBM Bob Shell context-file integration.
- Add a beta Builder Projects rule integration.
- Add a beta Charlie AGENTS.md instruction integration.
- Add a beta CodeAnt review-instructions integration.
- Add a beta Codebuff instruction integration.
- Add a beta Codegen instruction integration.
- Add a beta Coder Agents workspace-skill integration.
- Add a beta CodeRabbit path-instruction integration.
- Add a beta Command Code PostToolUse hook integration.
- Add a beta Deep Agents Code instruction integration.
- Add a beta Devin for Terminal PreToolUse hook integration.
- Add a beta dot-agents global-rule integration.
- Add a beta Docker Agent prompt-file integration.
- Add a beta ECA workspace-skill integration.
- Add a beta Elyra workspace-skill integration.
- Add a beta Firebase Studio AI-rules integration.
- Add a beta ForgeCode AGENTS.md instruction integration.
- Add a beta GitLab Duo custom-rules integration.
- Add a beta Greptile rules integration.
- Add a beta gptme instruction integration.
- Add a beta Jean2 instruction integration.
- Add a beta JetBrains AI Assistant project-rule integration.
- Add a beta Jules instruction integration.
- Add a beta LeanCTL project-instruction integration.
- Add a beta Kimi Code CLI PostToolUse hook integration.
- Add a beta LocalCode plugin integration.
- Add a beta mcp-agent agent-definition integration.
- Add a beta mini-SWE-agent config-fragment integration.
- Add a beta SWE-agent config-fragment integration.
- Add a beta Stagewise workspace-skill integration.
- Add a beta Mistral Vibe instruction integration.
- Add a beta Mux tool_post hook integration.
- Add a beta NovaKit context-file integration.
- Add a beta Knowns guidance-file integration.
- Add a beta Ona Agent workspace-skill integration.
- Add a beta pi-go workspace-skill integration.
- Add a beta Qodo review-guideline integration.
- Add a beta Replit Agent instruction integration.
- Add a beta Rovo Dev CLI project-memory integration.
- Add a beta Tabby system-prompt integration.
- Add a beta Tabnine CLI project-context integration.
- Add a beta Trae project-rule integration.
- Add a beta UiPath for Coding Agents instruction integration.
- Add a beta Warp project-rules integration.
- Add a beta Zencoder Zen Rules integration.

### Fixes

- Preserve existing instruction-file `.bak` backups instead of overwriting them during install.
- Preserve existing JetBrains AI Assistant `.bak` rule backups when installing over a custom rule.
- Normalize stored artifact sources for Copilot, Droid, and VS Code Copilot hook adapters.
- Add missing uninstall coverage for Claude Code, CodeBuddy, Cursor, and pi integrations.

## 0.7.1 - 2026-05-17

### Fixes

- Route `node scripts/run-vitest.mjs` output through the Vitest reducer so Rolldown plugin timing warnings do not drown out passing test summaries.
- Match wrapped Bash commands after harmless terminal setup preludes such as `tt title` or `tmux select-pane -T`.
- Route Claude Code through a `PreToolUse` Bash wrapper so Tokenjuice compacts the actual command result without duplicate `PostToolUse` context or approval-flow bypasses.
- Preserve CodeBuddy's native Bash approval flow when wrapping `PreToolUse` commands.
- Keep the Codex hook compatible with current Codex hook and approval surfaces, including `hooks`, `PermissionRequest`, Windows commands, async hooks, and approval/sandbox doctor reporting.
- Compact whole JSON fallback output without dropping non-zero exit status.
- Add timeout safety caps to Tokenjuice-installed Codex, Claude Code, and Copilot CLI hooks, with doctor warnings for stale entries.

### Maintenance

- Add `--help`/`-h` output to the Codex log analysis script.
- Update CI to the Node 24-ready pnpm setup action and remove the stale Release Drafter input warning.
