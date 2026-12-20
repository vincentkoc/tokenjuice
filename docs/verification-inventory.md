# Complete verification inventory

This inventory covers every entry in the CLI installer registry. Aliases share
a row because they call the same handler. The current registry has 121 handlers
and 140 accepted names. External plugins and manual products appear separately.

The [integration catalog](integrations.md) describes setup. The
[support matrix](adapter-support-matrix.md) records detailed acceptance limits.
A native fixture qualifies only its pinned executable, configuration and
permission mode. It does not qualify another model, a desktop session, a cloud
worker, or a composed provider such as T3.

## Evidence levels

- **Native** links a real host fixture that observes follow-up model requests.
  Read that fixture and its guide for supported behavior: some hosts require
  explicit wrapping, and Codex additive context does not establish replacement.
- **Hook contract** executes an installed hook as a child process. It establishes
  the wire contract, not native host loading or final model-visible bytes.
- **File contract** covers installer, doctor and removal behavior. Native
  instruction/skill loading, command adherence or review behavior is unqualified.

The [CLI tests](../test/cli/host-commands.test.ts) snapshot every name on Linux
in an empty project. Aether, Agent Layer, AgentsMesh, AI Memory Protocol
(including its alias) and the Copilot coding agent require project files.
Separate tests initialize those projects and check install, doctor and removal.
These checks cover CLI behavior. Native host evidence appears in the table.

## Installer targets

| Target and aliases | Recorded evidence | Native acceptance |
| --- | --- | --- |
| [`miniq`](miniq-integration.md) | [File contract](../test/hosts/miniq.test.ts) | Guidance only. Native skill loading and use remain unqualified. |
| [`mister-morph`](mister-morph-integration.md) | [File contract](../test/hosts/mister-morph.test.ts) | Guidance only. Native skill loading and use remain unqualified. |
| [`omo`](omo-integration.md) | [Native fixture](../scripts/omo-e2e.mjs) | Pinned OmO/Senpi; see the guide for the tested command and output boundaries. |
| [`paimon`](paimon-integration.md) | [File contract](../test/hosts/paimon.test.ts) | Guidance only. Native skill loading and use remain unqualified. |
| [`shelley`](shelley-integration.md) | [File contract](../test/hosts/shelley.test.ts) | Guidance only. Native skill loading and use remain unqualified. |
| [`snow-cli`](snow-cli-integration.md) | [Native fixture](../scripts/snow-cli-e2e.mjs) | Pinned Snow CLI; see the guide for the tested command and output boundaries. |
| [`zcode`](zcode-integration.md) | [File and runtime contract](../test/hosts/zcode.test.ts), [native fixture](../scripts/zcode-e2e.mjs) | Pinned 3.18.2 macOS agent: discovery, model-visible output, cwd and uninstall; see guide for limits. |
| [`adal`](adal-integration.md) | [File contract](../test/hosts/adal.test.ts) | Unqualified; see guide. |
| [`aether`](aether-integration.md) | [File contract](../test/hosts/aether.test.ts) | [Generated guidance](../scripts/instruction-generation-e2e.mjs) · Aether 0.10.19 shows the guidance in the minimal preset’s Default prompt. |
| [`aider`](aider-integration.md) | [File contract](../test/hosts/aider.test.ts) | [Native Aider 0.86.2](../scripts/aider-e2e.mjs) checks default prompts, both ways to load the convention and removal. Model adherence remains unqualified. |
| [`aictl`](aictl-integration.md) | [File contract](../test/hosts/aictl.test.ts) | Unqualified; see guide. |
| [`ai-memory-protocol`](ai-memory-protocol-integration.md), `aimemoryprotocol` | [File contract](../test/hosts/ai-memory-protocol.test.ts) | Unqualified; see guide. |
| [`agent-layer`](agent-layer-integration.md) | [File contract](../test/hosts/agent-layer.test.ts) | [Generated guidance](../scripts/instruction-generation-e2e.mjs) · Agent Layer 1.10.0 syncs an explicitly ordered local instruction to Codex. |
| [`agentinit`](agentinit-integration.md), `agent-init` | [File contract](../test/hosts/agentinit.test.ts) | [Native sync](../scripts/rule-sync-e2e.mjs) · AgentInit 1.28.0 generates Claude instructions from the project file. |
| [`agentlink`](agentlink-integration.md) | [File contract](../test/hosts/agentlink.test.ts) | Unqualified; see guide. |
| [`agentloom`](agentloom-integration.md) | [File contract](../test/hosts/agentloom.test.ts) | [Native sync](../scripts/rule-sync-e2e.mjs) · Agentloom 0.1.13 updates existing Codex and Claude files and generates a Cursor rule. |
| [`agents-cli`](agents-cli-integration.md) | [File contract](../test/hosts/agents-cli.test.ts) | Unqualified; see guide. |
| [`agents-md`](agents-md-integration.md), `agentsmd` | [Native Codex fixture](../scripts/codex-e2e.mjs) | Codex CLI 0.179.0 loads the project guidance on macOS. Model adherence and other readers remain unqualified. |
| [`agentsge`](agentsge-integration.md) | [File contract](../test/hosts/agentsge.test.ts) | [Native sync](../scripts/rule-sync-e2e.mjs) · agentsge 0.2.1 generates pointers to the rules directory. The agent must read the source rule. |
| [`agentsmesh`](agentsmesh-integration.md) | [File contract](../test/hosts/agentsmesh.test.ts) | [Generated guidance](../scripts/instruction-generation-e2e.mjs) · AgentsMesh 0.44.0 generates Codex CLI instructions. |
| [`amazon-q`](amazon-q-integration.md) | [File contract](../test/hosts/amazon-q.test.ts) | Unqualified; see guide. |
| [`atomcode`](atomcode-integration.md) | [File contract](../test/hosts/atomcode.test.ts) | Project skill; native execution unqualified. |
| [`amp`](amp-integration.md) | [File contract](../test/hosts/amp.test.ts) | Unqualified; see guide. |
| [`antigravity`](antigravity-integration.md) | [File contract](../test/hosts/antigravity.test.ts) | Unqualified; see guide. |
| [`anywhere-agents`](anywhere-agents-integration.md) | [File contract](../test/hosts/anywhere-agents.test.ts) | Unqualified; see guide. |
| [`augment`](augment-integration.md) | [File contract](../test/hosts/augment.test.ts) | Unqualified; see guide. |
| [`avante`](avante-integration.md) | [File contract](../test/hosts/avante.test.ts) | Unqualified; see guide. |
| [`baz`](baz-integration.md) | [File contract](../test/hosts/baz.test.ts) | Unqualified; see guide. |
| [`bito`](bito-integration.md) | [File contract](../test/hosts/bito.test.ts) | Unqualified; see guide. |
| [`blackbox`](blackbox-integration.md) | [File contract](../test/hosts/blackbox.test.ts) | Unqualified; see guide. |
| [`blocks`](blocks-integration.md) | [File contract](../test/hosts/blocks.test.ts) | Unqualified; see guide. |
| [`clawdbot`](clawdbot-integration.md) | [File contract](../test/hosts/clawdbot.test.ts) | Unqualified; see guide. |
| [`bob`](bob-integration.md) | [File contract](../test/hosts/bob.test.ts) | Unqualified; see guide. |
| [`builder`](builder-integration.md) | [File contract](../test/hosts/builder.test.ts) | Unqualified; see guide. |
| [`charlie`](charlie-integration.md) | [File contract](../test/hosts/charlie.test.ts) | Unqualified; see guide. |
| [`codex`](codex-integration.md) | [Native fixture](../scripts/codex-e2e.mjs) | Explicit wrapping qualified; native hook lacks exit status and stays off. |
| [`claude-code`](spec.md) | [Native fixture](../scripts/claude-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`cline`](cline-integration.md) | [Native fixture](../scripts/cline-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`codeant`](codeant-integration.md) | [File contract](../test/hosts/codeant.test.ts) | Unqualified; see guide. |
| [`codebuff`](codebuff-integration.md) | [File contract](../test/hosts/codebuff.test.ts) | Unqualified; see guide. |
| [`codegen`](codegen-integration.md) | [File contract](../test/hosts/codegen.test.ts) | Unqualified; see guide. |
| [`coder-agents`](coder-agents-integration.md), `coderagents` | [File contract](../test/hosts/coder-agents.test.ts) | Unqualified; see guide. |
| [`codebuddy`](codebuddy-integration.md) | [Native fixture](../scripts/codebuddy-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`codely-cli`](codely-cli-integration.md) | [Hook contract](../scripts/hook-contracts.mjs) | [One-shot CLI fixture](../scripts/codely-cli-e2e.mjs) checks discovery, policy, output and removal in CI. Model delivery remains unverified. |
| [`command-code`](command-code-integration.md), `commandcode` | [File contract](../test/hosts/command-code.test.ts) | Authentication blocks native tool execution; additive hook retired. |
| [`continue`](continue-integration.md) | [File contract](../test/hosts/continue.test.ts) | [Native CLI 1.5.47](../scripts/continue-e2e.mjs) covers rule loading, explicit Bash wrapping and removal. Editor sessions remain unqualified. |
| [`copilot-agent`](copilot-agent-integration.md) | [Native fixture](../scripts/copilot-cli-e2e.mjs) | Local Copilot CLI repository hook only; cloud job unqualified. |
| [`craft-agents`](craft-agents-integration.md) | [File contract](../test/hosts/craft-agents.test.ts) | Selected workspace skill; native execution unqualified. |
| [`crush`](crush-integration.md) | [Native fixture](../scripts/crush-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`cursor`](cursor-integration.md) | [Hook contract](../scripts/hook-contracts.mjs) | Native loading/model delivery unqualified; see guide. |
| [`deepagents`](deepagents-integration.md) | [File contract](../test/hosts/deepagents.test.ts) | [Agent graph 0.2.27](../scripts/deepagents-e2e.py) checks instruction loading, shell results and removal in process. The standalone CLI server remains unqualified. |
| [`deveco`](deveco-integration.md) | [Source contract](../test/hosts/deveco.test.ts) and [file lifecycle](../test/hosts/deveco-install.test.ts) | Unqualified; source snapshot and limits in guide. |
| [`devin`](devin-integration.md) | [File contract](../test/hosts/devin.test.ts) | Hook lifecycle only; selected native/cloud environment unqualified. |
| [`dot-agents`](dot-agents-integration.md) | [File contract](../test/hosts/dot-agents.test.ts) | Unqualified; see guide. |
| [`docker-agent`](docker-agent-integration.md), `dockeragent`, `cagent` | [File contract](../test/hosts/docker-agent.test.ts) | Unqualified; see guide. |
| [`eca`](eca-integration.md) | [File contract](../test/hosts/eca.test.ts) | Unqualified; see guide. |
| [`elyra`](elyra-integration.md) | [File contract](../test/hosts/elyra.test.ts) | Unqualified; see guide. |
| [`empryo`](empryo-integration.md), `soulforge` | [File and payload contracts](../test/hosts/empryo.test.ts); [native CLI fixture](../scripts/empryo-e2e.mjs) | Native `2.20.25` hooks, lifecycle, default denial and follow-up model requests; host failure-output limits remain. |
| [`firebase-studio`](firebase-studio-integration.md) | [File contract](../test/hosts/firebase-studio.test.ts) | Unqualified; see guide. |
| [`forgecode`](forgecode-integration.md), `forge-code` | [File contract](../test/hosts/forgecode.test.ts) | Unqualified; see guide. |
| [`fx`](fx-integration.md) | Instruction lifecycle and CLI contracts. | Native fx session and model-visible execution remain unqualified. |
| [`gemini-cli`](gemini-cli-integration.md) | [Native fixture](../scripts/gemini-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`gitlab-duo`](gitlab-duo-integration.md) | [File contract](../test/hosts/gitlab-duo.test.ts) | Unqualified; see guide. |
| [`grok-cli`](grok-cli-integration.md) | [Native fixture](../scripts/grok-cli-e2e.mjs) | Explicit wrapping qualified; automatic additive hook retired. |
| [`gptme`](gptme-integration.md) | [File contract](../test/hosts/gptme.test.ts) | Unqualified; see guide. |
| [`jean2`](jean2-integration.md) | [File contract](../test/hosts/jean2.test.ts) | Unqualified; see guide. |
| [`grok-build`](grok-build-integration.md) | [File contract](../test/hosts/grok-build.test.ts) | Unqualified; see guide. |
| [`grok-bot`](grok-bot-integration.md), `grokbot` | [File contract](../test/hosts/grok-bot.test.ts) | Account sign-in required; local rule and cloud skill unqualified. |
| [`goose`](goose-integration.md) | [Native fixture](../scripts/goose-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`greptile`](greptile-integration.md) | [File contract](../test/hosts/greptile.test.ts) | Unqualified; see guide. |
| [`qodo`](qodo-integration.md) | [File contract](../test/hosts/qodo.test.ts) | Unqualified; see guide. |
| [`coderabbit`](coderabbit-integration.md) | [File contract](../test/hosts/coderabbit.test.ts) | Unqualified; see guide. |
| [`jetbrains-ai`](jetbrains-ai-integration.md) | [File contract](../test/hosts/jetbrains-ai.test.ts) | Unqualified; see guide. |
| [`junie`](junie-integration.md) | [File contract](../test/hosts/junie.test.ts) | Unqualified; see guide. |
| [`jules`](jules-integration.md) | [File contract](../test/hosts/jules.test.ts) | Unqualified; see guide. |
| [`leanctl`](leanctl-integration.md) | [File contract](../test/hosts/leanctl.test.ts) | Unqualified; see guide. |
| [`kimi`](kimi-integration.md) | [Native fixture](../scripts/kimi-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`localcode`](localcode-integration.md), `local-code` | [File contract](../test/hosts/localcode.test.ts) | Unqualified; see guide. |
| [`kiro`](kiro-integration.md) | [File contract](../test/hosts/kiro.test.ts) | Unqualified; see guide. |
| [`kilo`](kilo-integration.md) | [File contract](../test/hosts/kilo.test.ts) | [Native CLI fixture](../scripts/kilo-e2e.mjs) · Kilo CLI 7.10.0, system instructions and explicit wrapping. IDE behavior remains unqualified. |
| [`mcp-agent`](mcp-agent-integration.md), `mcpagent` | [File contract](../test/hosts/mcp-agent.test.ts) | Unqualified; see guide. |
| [`mistral-vibe`](mistral-vibe-integration.md), `mistralvibe` | [Native fixture](../scripts/mistral-vibe-e2e.mjs) | Vibe 3.2.4 with project trust, explicit wrapping and a local scripted model. |
| [`mimo-code`](mimo-code-integration.md) | [Native fixture](../scripts/mimo-e2e.mjs) | Pinned `0.1.18` CLI and loopback provider on macOS arm64 and in Linux x64 CI. |
| [`mini-swe-agent`](mini-swe-agent-integration.md), `mini-sweagent` | [Native fixture](../scripts/mini-swe-agent-e2e.mjs) | CLI 2.4.6 with the installed observation template and a local scripted model. |
| [`swe-agent`](swe-agent-integration.md), `sweagent` | [File contract](../test/hosts/swe-agent.test.ts) | Unqualified; see guide. |
| [`stagewise`](stagewise-integration.md) | [File contract](../test/hosts/stagewise.test.ts) | Unqualified; see guide. |
| [`muse-code`](muse-code-integration.md) | [File contract](../test/hosts/muse-code.test.ts) | Unqualified; project skill guidance only. |
| [`mux`](mux-integration.md) | [Native fixture](../scripts/mux-e2e.mjs) | Explicit wrapping qualified; automatic additive hook retired. |
| [`nanobot`](nanobot-integration.md) | Workspace skill lifecycle and CLI contracts. | [Native 0.5.1 CLI fixture](../scripts/nanobot-e2e.mjs) checks discovery, skill reads, next-request shell output and removal. Live model adherence remains unqualified. |
| [`novakit`](novakit-integration.md) | [File contract](../test/hosts/novakit.test.ts) | Unqualified; see guide. |
| [`knowns`](knowns-integration.md) | [File contract](../test/hosts/knowns.test.ts) | Unqualified; see guide. |
| [`ona`](ona-integration.md) | [File contract](../test/hosts/ona.test.ts) | Unqualified; see guide. |
| [`warp`](warp-integration.md) | [File contract](../test/hosts/warp.test.ts) | Unqualified; see guide. |
| [`openhands`](openhands-integration.md) | [File contract](../test/hosts/openhands.test.ts) | Canvas runtime unavailable; explicit wrapping remains unqualified. |
| [`open-interpreter`](open-interpreter-integration.md), `openinterpreter` | [File contract](../test/hosts/open-interpreter.test.ts) | Unqualified; see guide. |
| [`openwebui`](openwebui-integration.md) | [File contract](../test/hosts/openwebui.test.ts) | [Exported Python tool](../scripts/openwebui-tool-e2e.py) · Calls the built CLI with Pydantic 2. Workspace import and chat delivery remain unqualified. |
| [`plandex`](plandex-integration.md) | [File contract](../test/hosts/plandex.test.ts) | Unqualified; see guide. |
| [`ante`](ante-integration.md) | [Native fixture](../scripts/ante-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`qoder`](qoder-integration.md) | [File contract](../test/hosts/qoder.test.ts) | Unqualified; see guide. |
| [`qoder-cli`](qoder-integration.md) | [Hook contract](../scripts/hook-contracts.mjs) | Native loading/model delivery unqualified; see guide. |
| [`replit`](replit-integration.md), `replit-agent` | [File contract](../test/hosts/replit.test.ts) | Unqualified; see guide. |
| [`qwen-code`](qwen-code-integration.md) | [Native fixture](../scripts/qwen-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`qwenwork`](qwenwork-integration.md) | [File contract](../test/hosts/qwenwork.test.ts) | Unqualified; see guide. |
| [`qoderwork`](qoderwork-integration.md) | [File contract](../test/hosts/qoderwork.test.ts) | Unqualified; see guide. |
| [`pi`](spec.md) | [Native fixture](../scripts/pi-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`pi-go`](pi-go-integration.md), `pigo` | [File contract](../test/hosts/pi-go.test.ts) | Unqualified; see guide. |
| [`opencode`](spec.md) | [Native fixture](../scripts/opencode-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`opencode-v2`](opencode-v2-integration.md) | [Native fixture](../scripts/opencode-v2-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`roo`](roo-integration.md) | [File contract](../test/hosts/roo.test.ts) | Unqualified; see guide. |
| [`rovo`](rovo-integration.md), `rovo-dev` | [File contract](../test/hosts/rovo.test.ts) | Unqualified; see guide. |
| [`ruler`](ruler-integration.md) | [File contract](../test/hosts/ruler.test.ts) | [Generated guidance](../scripts/instruction-generation-e2e.mjs) · Ruler 0.3.46 generates local Codex instructions. |
| [`tabnine`](tabnine-integration.md) | [File contract](../test/hosts/tabnine.test.ts) | Unqualified; see guide. |
| [`tabby`](tabby-integration.md) | [File contract](../test/hosts/tabby.test.ts) | Unqualified; see guide. |
| [`trae`](trae-integration.md) | [File contract](../test/hosts/trae.test.ts) | Unqualified; see guide. |
| [`uipath`](uipath-integration.md) | [File contract](../test/hosts/uipath.test.ts) | Unqualified; see guide. |
| [`vscode-copilot`](vscode-copilot-integration.md) | [Hook contract](../scripts/hook-contracts.mjs) | Native loading/model delivery unqualified; see guide. |
| [`windsurf`](windsurf-integration.md) | [File contract](../test/hosts/windsurf.test.ts) | Unqualified; see guide. |
| [`copilot-cli`](copilot-cli-integration.md) | [Native fixture](../scripts/copilot-cli-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`droid`](droid-integration.md) | [Native fixture](../scripts/droid-e2e.mjs) | Pinned CLI only; see the fixture and guide. |
| [`zed`](zed-integration.md) | [File contract](../test/hosts/zed.test.ts) | Unqualified; see guide. |
| [`zencoder`](zencoder-integration.md) | [File contract](../test/hosts/zencoder.test.ts) | Unqualified; see guide. |

## Products outside the installer registry

| Product | Evidence and acceptance boundary |
| --- | --- |
| [MiniMax Code](minimax-code-integration.md) | [Native fixture](../scripts/minimax-e2e.mjs) checks `0.8.5` on Ubuntu/Node 24 with default `run_code` and direct `bash`. Both cover local discovery, enable/disable/remove, compaction, exact/raw results and full failure output with exit status. Uses isolated loopback BYOK and explicit full permission mode; other permission modes/platforms remain unqualified. The host plugin manager owns lifecycle. |
| [DeepSeek Harness](deepseek-harness-integration.md) | [Native fixture](../scripts/deepseek-e2e.mjs) covers its pinned CLI/profile. The native plugin activation route is separate from `tokenjuice install`. Other versions and PTC sessions require separate acceptance. |
| [OpenClaw](integration-playbook.md#openclaw-plugin-acceptance) | [Native fixture](../scripts/openclaw-e2e.mjs) checks local 2026.12.16 sessions with this build before enabling the plugin, while active and after disabling it. Gateway installation and hosted providers remain unqualified. |
| [T3 Code](t3-code-integration.md) | [Custom Codex fixture](../scripts/t3-codex-e2e.mjs) qualifies explicit wrapping through T3 `0.1.17` and Codex `0.179.0`. [Custom Claude fixture](../scripts/t3-claude-e2e.mjs) qualifies automatic hook loading/removal and native model-visible results with Claude Code `2.1.353`. [Managed OpenCode V2 fixture](../scripts/t3-opencode-v2-e2e.mjs) qualifies V2 `2.6.6` plugin loading/removal through T3. Shadow homes, OpenCode V1/other providers and existing shared/external servers and remote/desktop routes remain unqualified. |
| [WorkBuddy](workbuddy-integration.md) | Packaged skill metadata only; desktop import, enablement and actual model-visible tool output unqualified. |
| [QwenPaw](qwenpaw-integration.md) | [Packaged skill tests](../test/packaging/qwenpaw-skill.test.ts) cover dependency and command guidance. Native workspace import, enablement and model-visible output remain unqualified. |
| [Doubao Work](doubao-work-integration.md) | Packaged skill metadata only; personal importer and tool execution unqualified. |
| [AutoClaw](autoclaw-integration.md) | Copyable workflow only; custom-skill creation/loading and runtime execution unqualified. |
| [QClaw](qclaw-migration.md) | Migration guidance only; account migration does not qualify WorkBuddy. |

## Generated guidance

Run the [four-host fixture](../scripts/instruction-generation-e2e.mjs) on
macOS in a disposable environment with outbound networking disabled. Build
Tokenjuice first, then pass the executable paths for the versions in the
table, in this order.

```sh
pnpm build
node scripts/instruction-generation-e2e.mjs /path/to/aether /path/to/al /path/to/agentsmesh /path/to/ruler
```

The fixture creates a project per host. For Agent Layer it adds the local
selector before install and removes the selector before uninstall. It checks
that each source file appears and is later deleted. The original project
instruction must survive both changes. The fixture looks for both wrap
commands in the assembled Aether prompt or generated
`AGENTS.md` only while the source is installed. These checks do not exercise a model or establish that it will
follow the instructions.

### Rule synchronization

Run the [sync fixture](../scripts/rule-sync-e2e.mjs) on macOS with the npm
executables for `agentinit@1.28.0`, `agentloom@0.1.13` and `agentsge@0.2.1`.
Use disposable projects and block outbound networking. The fixture checks the
generated files, including removal and preservation of unrelated instructions.
Whether a particular agent reads and follows the result is a separate check.

```sh
pnpm build
node scripts/rule-sync-e2e.mjs /path/to/agentinit /path/to/agentloom /path/to/agents
```

## Finish native acceptance

For an unqualified target, record a version, execution environment and selected
configuration before starting a disposable session. Confirm the host loads the
owned file/hook/skill, then inspect the authoritative tool result or next model
request. Exercise noisy output, an exact read, raw bypass and a failing command.
For review-only products, verify the documented review guidance instead of
inventing shell execution. Confirm removal preserves unrelated configuration.

Credentials, desktop imports, runtime availability and cloud execution are
host-specific dependencies. File tests must not substitute for these checks.
Use the [acceptance record](adapter-support-matrix.md#acceptance-record) when
adding evidence, and update this inventory when installer handlers or aliases
change. Keep safety/path/lifecycle regressions even after adding native proof.
