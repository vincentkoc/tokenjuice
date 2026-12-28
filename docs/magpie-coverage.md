# Magpie agent coverage

This audit covers the 38 agents in the supplied [Magpie website](https://usemagpie.ai/)
list, checked on 2026-11-14 against tokenjuice
`2157b4360af27b4e70ad98e51608cd40d10ad266`. The upstream
[Magpie repository](https://github.com/yetone/magpie) has a larger, changing list.
Magpie configures model providers; that does not establish that an agent can
rewrite a command or replace a tool result.

At this baseline, 17 agents have a tokenjuice route and 21 have no dedicated
integration. Existing coverage includes guidance and explicit wrapping; it does
not mean automatic compaction or native session acceptance. See the
[support matrix](adapter-support-matrix.md) for the evidence behind existing
routes.

Of the 21 baseline gaps, 20 now have an integration on `main`. Nine have
real-host evidence on the versions named in their guides. Ten provide
instruction or skill guidance. DevEco Code is available on `main` as a beta whose
plugin and installation contracts are tested. Released-host execution still
requires the operator to review the vendor agreements. Codely CLI has since
landed as a beta with a native one-shot fixture. Model delivery still needs
authenticated acceptance.

## December 2026 additions

The Magpie website now lists 43 agents. The five entries added since the
November snapshot have the following routes. The
[Magpie source snapshot](https://github.com/yetone/magpie/tree/61a9d7bcfd009c2e111c4ff6b97793684ae801db)
and the separate [community catalog](https://github.com/magpie-community/plugins/tree/b17732970d21c835ad887221418bc895521c0a79)
describe provider wiring. Use each agent's own contract to select a compaction route.

| Agent | What to use today | What to verify next |
| --- | --- | --- |
| [cc-haha](https://cchaha.ai/en/start/install/) | Use explicit wrapping in its bundled CLI. | Its desktop and CLI ship their own engine. Test user-hook discovery in an isolated cc-haha session before sharing Claude Code's installer. |
| [Kigi](https://github.com/ELY-Open-Source/Kigi-CLI/blob/v0.1.22/crates/codegen/kigi-hooks/src/result.rs) | Use explicit wrapping. | The pre-tool hook returns allow or deny. Any native input rewrite needs a separate host contract. |
| [Open Code Review](https://github.com/alibaba/open-code-review) | Run delegated review through a supported host. Save native review results to a file when you need line-level findings. | Keep review reports and JSON intact. Check the host route when the delegated workflow runs shell commands. |
| [Bub](https://bub.build/docs/build/skills/) | Place guidance in the workspace's `.agents/skills/` directory. | Verify skill discovery in a released Bub CLI and check the runtime hook contract before claiming automatic compaction. |
| [oi](https://github.com/egoist/oi/blob/v0.1.22/docs/hooks.md) | Use explicit wrapping. | Its `before_tool` hook can rewrite input before approval. Check the approval matcher, exact reads and command failures in a native session. |

For adjacent agent stacks, start with the existing [T3 Code provider routes](t3-code-integration.md),
[framework integrations](framework-integrations.md) and [OpenHands guidance](openhands-integration.md).
For CLI output, the [built-in rules](rules.md) cover the common build and test tools
as well as Lean, Lake, TLA+ and Quint. A project warrants a dedicated rule when
a supported command produces repeatable noise and the summary can keep the
diagnostics, results and machine-readable forms people use.

## Existing routes

| Agent | Baseline route | Native gap or limit |
| --- | --- | --- |
| [Claude Code](spec.md) | Pre-tool wrapping | Native fixture qualifies its pinned CLI. |
| [Codex](codex-integration.md) | Explicit wrapping | Hook payload lacks structured shell exit status; automatic compaction stays off. |
| [Gemini CLI](gemini-cli-integration.md) | Pre-tool wrapping | Native fixture qualifies its pinned CLI. |
| [OpenCode](opencode-v2-integration.md) | Separate V1 and V2 result plugins | Major versions have different loaders and tool schemas. |
| Pi | Native result extension | See the [support matrix](adapter-support-matrix.md) for the pinned native fixture. |
| [Goose](goose-integration.md) | Instruction guidance | Native post-hooks observe calls; they do not replace results. |
| [Cursor CLI](cursor-integration.md) | Pre-tool wrapping | Installed-hook contracts; native model-request acceptance remains unqualified. |
| [Copilot CLI](copilot-cli-integration.md) | Result replacement | Pinned native fixture; preserve completion and failure metadata. |
| [VS Code](vscode-copilot-integration.md) | Legacy Local Copilot pre-tool wrapping | Newer harness and native session acceptance remain unqualified. |
| [Crush](crush-integration.md) | Native skill guidance | New result-replacement hook lacks structured Bash exit/completion metadata. |
| [DeepSeek Harness](deepseek-harness-integration.md) | Native Cordis plugin | PTC canonical values are separate; explicit wrapping there. |
| [Command Code](command-code-integration.md) | Explicit wrapping | Legacy additive hook retired; native ModApi lacks structured shell exit/completion status. |
| [Devin](devin-integration.md) | Pre-tool wrapping | Native session acceptance remains unqualified. |
| [Hermes Agent](framework-integrations.md#hermes) | Native output-transform plugin | Existing source/bundle lifecycle and native fixture; no duplicate adapter needed. |
| [Kimi Code](kimi-integration.md) | Explicit wrapping | External hooks cannot rewrite input or replace results. |
| [Droid](droid-integration.md) | Pre-tool wrapping | Pinned native fixture; host autonomy rules still apply. |
| [Grok Build](grok-build-integration.md) | Project instructions | Passive hook stdout cannot replace a tool result. |

## Implementations and open proposals

Native skill discovery provides guidance, not an automatic tool hook. A file
contract test cannot establish that the agent loads a skill or follows it.
Keep native acceptance unqualified until a real host session verifies loading,
compaction, exact reads, raw bypass, failures and removal.

| Agent and primary source | Implementation PR | Status on `main` | Contract to preserve |
| --- | --- | --- | --- |
| [MiMo Code](https://github.com/XiaomiMiMo/MiMo-Code) | [Native file hook](https://github.com/vincentkoc/tokenjuice/pull/446) | Native fixture passed | Mutable `tool.execute.after`; require explicit successful Bash status and no unresolved truncation. Its loader differs from OpenCode. |
| [DevEco Code](https://developer.huawei.com/consumer/cn/doc/HarmonyOS-Guides/ide-deveco-code-common-configure/) | [Native file hook](https://github.com/vincentkoc/tokenjuice/pull/450) | Beta, file and payload contracts | Mutable Bash result hook; preserve explicit exit/truncation metadata. Native `0.3.0-stable` blocks headless use until product consent, so model-visible acceptance remains unqualified. |
| [fx](https://github.com/vercel-labs/fx) | [Instruction guidance](https://github.com/vincentkoc/tokenjuice/pull/452) | Guidance only | Internal hooks are not a documented CLI user-hook loader; SDK observer hooks do not establish replacement. |
| [omp](https://github.com/can1357/oh-my-pi/blob/main/docs/extension-loading.md) | [Native extension](https://github.com/vincentkoc/tokenjuice/pull/442) | Native fixture passed | Use omp's own loader and event schema; preserve failure flags and structured details. |
| [OmO](https://github.com/code-yeongyu/oh-my-openagent) | [Native Senpi extension](https://github.com/vincentkoc/tokenjuice/pull/449) | Native fixture passed | Resolve OmO's agent directory; a content replacement must not leave stale `structuredContent`. |
| [Mister Morph](https://github.com/quailyquaily/mistermorph/blob/main/docs/skills.md) | [Native skill guidance](https://github.com/vincentkoc/tokenjuice/pull/455) | Guidance only | Resolve `file_state_dir/skills`; shell enablement and explicit skill activation remain host-owned. |
| [Muse Code](https://dev.meta.ai/docs/muse-code/extending) | [Native skill guidance](https://github.com/vincentkoc/tokenjuice/pull/460) | Guidance only | Published hook docs do not establish a result-replacement wire contract. |
| [Empryo](https://github.com/proxysoul/Empryo) | [SoulForge pre-tool wrapping](https://github.com/vincentkoc/tokenjuice/pull/447) | Native fixture passed | Current engine consumes `PreToolUse.updatedInput`; use current SoulForge config paths, not an old provider-config location. |
| [nanobot](https://github.com/HKUDS/nanobot/blob/main/nanobot/agent/skills.py) | [Workspace skill](https://github.com/vincentkoc/tokenjuice/pull/458) | Guidance only | `after_execute_tool` return values are ignored; Python hooks require application registration. |
| [miniQ](https://github.com/LeadingThink/miniQ/blob/main/crates/miniq-skills/src/store.rs) | [Workspace/user skill](https://github.com/vincentkoc/tokenjuice/pull/461) | Guidance only | Existing pre-hooks can block and post-hooks append feedback; neither establishes replacement. |
| [Paimon](https://github.com/aisk/paimon#skills) | [Native skill guidance](https://github.com/vincentkoc/tokenjuice/pull/454) | Guidance only | Use its documented skill roots; a custom Python toolset is a different integration contract. |
| [MiniMax Code](https://github.com/MiniMax-AI/minimax-code) | [Native plugin with pre-tool wrapping](https://github.com/vincentkoc/tokenjuice/pull/441) | Native fixture passed | Verify parser behavior, not only interface declarations; native and Claude hook formats differ. |
| [Craft Agents](https://thecraftagents.com/docs/skills/overview/) | [Explicit-workspace skill](https://github.com/vincentkoc/tokenjuice/pull/456) | Guidance only | Select the workspace; its isolated Pi backend does not load arbitrary global Pi extensions. |
| [Tuanjie Cowork / Codely](https://codely-docs.tuanjie.cn/en/features-introduction/Hooks/) | [Codely pre-tool wrapping](https://github.com/vincentkoc/tokenjuice/pull/624) | Beta, native one-shot fixture | Use `BeforeTool` and its CLI settings. Codely `1.0.0-rc.82` verifies rewrite and removal locally. Authenticated model delivery and Cowork desktop discovery need separate acceptance. |
| [ZCode](https://zcode.z.ai/en/docs/hooks) | [Native pre-tool wrapping](https://github.com/vincentkoc/tokenjuice/pull/451) | Native fixture passed | Return full `updatedInput`; preserve all Bash fields and downstream permission checks. |
| [OpenHanako](https://github.com/liliMozi/openhanako/blob/main/PLUGIN_SDK.md) | [Native full-access extension plugin](https://github.com/vincentkoc/tokenjuice/pull/453) | Native fixture passed | Main shell is `exec_command`; compact only completed non-TTY successes and preserve `details.execCommand`. |
| [AtomCode](https://atomcode.atomgit.com/docs/en/plugins.html) | [Native skill guidance](https://github.com/vincentkoc/tokenjuice/pull/457) | Guidance only | Use documented project skill discovery; plugin trust and native model-visible acceptance remain host-owned. |
| [Snow CLI](https://github.com/MayDay-wpf/snow-cli/blob/main/docs/usage/en/07.Hooks%20Configuration.md) | [Native result hook](https://github.com/vincentkoc/tokenjuice/pull/445) | Native fixture passed | `afterToolCall` exit 1 replaces content; preserve the serialized terminal result, stderr and exit status. |
| [QwenPaw](https://github.com/agentscope-ai/QwenPaw/blob/main/website/public/docs/skills.en.md) | [Explicit-workspace skill](https://github.com/vincentkoc/tokenjuice/pull/448) | Guidance only | Dispatch/response message hooks are not per-tool hooks; legacy middleware needs separate native proof. |
| [Alma](https://alma.now/docs/plugins/hooks-events) | [Native pre-tool plugin](https://github.com/vincentkoc/tokenjuice/pull/443) | Native fixture passed | Linux Alma Server 0.4.2893 loads the bundle and rewrites foreground Bash. The next model request receives smaller output, exact/raw bytes and failure status. Disabling restores the original output. |
| [Shelley](https://github.com/boldsoftware/shelley/blob/main/skills/skills.go) | [Native skill guidance](https://github.com/vincentkoc/tokenjuice/pull/459) | Guidance only | User skill root has no extra `skills/` component; published hooks lack a tool-result transform. |

## Upstream native gaps

| Host | Required upstream change | Submission boundary |
| --- | --- | --- |
| [Codex](https://github.com/openai/codex/issues/24175) | Expose structured shell exit/completion metadata to `PostToolUse` without changing existing string responses. | [Contribution policy](https://github.com/openai/codex/blob/main/docs/contributing.md) does not accept external code contributions or PRs; the existing issue is the upstream tracking route. |
| [Crush](https://github.com/charmbracelet/crush/pull/4292) | Forward structured Bash exit/completion metadata to result hooks. Nonzero exits can currently return ordinary text responses. | Upstream PR preserves event/error semantics; tokenjuice remains guidance-only until the required contract ships. |
| [Kimi Code](https://github.com/MoonshotAI/kimi-code/issues/345) | Bridge external `PreToolUse.updatedInput` into the existing input-rewrite engine. | [Contribution policy](https://github.com/MoonshotAI/kimi-code/blob/main/CONTRIBUTING.md) requires a maintainer invitation for external features; no invitation was present in the issue at audit time. |
| [Command Code](https://commandcode.ai/docs/mods) | Expose structured exit/completion/abort status to `afterToolCall` mods. In published `1.89.1`, failed, timed-out and aborted shell commands can return non-error text results. | Runtime source is not public; the public registry cannot implement this API change. Keep explicit wrapping until the native contract supplies trustworthy status. |

The [Alma plugin submission](https://github.com/yetone/alma-plugins/pull/39)
proposes the integration for the upstream plugin catalog. The Tokenjuice CI
job verifies the locally installed bundle on Linux Alma Server 0.4.2893.

Do not remove working guidance because automatic replacement is unavailable.
Do not advertise an unverified API, use provider configuration as hook evidence,
or infer shared integration support from a fork's ancestry.
