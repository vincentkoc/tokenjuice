<img src="../../docs/tokenjuice.jpg" alt="tokenjuice 横幅"/>

# tokenjuice 🧃

为频繁使用终端的智能体工作流提供轻量级输出压缩。

[![npm](https://img.shields.io/npm/v/tokenjuice)](https://www.npmjs.com/package/tokenjuice)
[![持续集成](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml)
[![MIT 许可证](https://img.shields.io/github/license/vincentkoc/tokenjuice)](https://github.com/vincentkoc/tokenjuice/blob/main/LICENSE)
[![赞助](https://img.shields.io/badge/Sponsor-30363D?logo=githubsponsors&logoColor=EA4AAA)](https://github.com/sponsors/vincentkoc)

[English](https://github.com/vincentkoc/tokenjuice/blob/main/README.md) · **简体中文** · [日本語](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ja.md) · [한국어](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ko.md) · [Español](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.es.md) · [Français](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.fr.md) · [Deutsch](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.de.md) · [Русский](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ru.md)

tokenjuice 运行输出冗长的命令，将结果精简后返回给智能体。相同的输入始终得到相同的压缩结果。
它根据 JSON 规则汇总列表、测试输出、构建日志等终端输出。
CLI 和各宿主集成共用同一套核心逻辑。

## 安装

需要 **Node.js 22 或更高版本**。

```bash
npm install -g tokenjuice
tokenjuice --version
tokenjuice wrap -- git status
```

使用其他包管理器：

```bash
pnpm add -g tokenjuice
yarn global add tokenjuice
```

使用 Homebrew：

```bash
brew tap vincentkoc/tap
brew install tokenjuice
```

发布产物和 Linux 软件包详见[分发说明](../../docs/distribution.md)。

## 宿主集成

下表涵盖 CLI 和编辑器中的智能体运行环境、桌面客户端、指令格式及框架适配器。
点击名称即可查看相应的配置指南。**工具调用前包装**会在执行前改写命令；**结果替换**会压缩已捕获的输出；**指令引导**仅提示智能体调用 `tokenjuice wrap`，不会自动执行。
需要手动导入的集成、已停用的钩子和实验性集成方式均单独标注。

已测试的版本和已知局限详见[支持矩阵](../../docs/adapter-support-matrix.md)。[验证清单](../../docs/verification-inventory.md)列出了安装程序支持的所有目标及其别名。
doctor 检查通过只能确认托管配置无误，不能证明宿主已加载配置或模型已收到压缩后的输出。

### 智能体运行环境与框架目录

| 标志 | 智能体运行环境 / 客户端 / 框架 | 集成方式 | 配置方法 | 配置位置 / 限制 |
| --- | --- | --- | --- | --- |
| <img width="48" height="48" src="../../docs/logos/adal.png" alt="AdaL CLI" /> | [AdaL CLI](../../docs/adal-integration.md) | 指令引导 | `tokenjuice install adal` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/aether.png" alt="Aether" /> | [Aether](../../docs/aether-integration.md) | 指令引导 | `tokenjuice install aether` | `.aether/tokenjuice.md` / `.aether/settings.json` |
| <img width="48" height="48" src="../../docs/logos/agent-layer.png" alt="Agent Layer" /> | [Agent Layer](../../docs/agent-layer-integration.md) | 指令引导 | `tokenjuice install agent-layer` | `.agent-layer/instructions/tokenjuice.md`；安装或卸载后运行 `al sync` |
| — | [AgentInit](../../docs/agentinit-integration.md) | 指令引导 | `tokenjuice install agentinit` | `AGENTS.md`；安装或卸载后运行 `agentinit sync` |
| <img width="48" height="48" src="../../docs/logos/agentlink.png" alt="Agentlink" /> | [Agentlink](../../docs/agentlink-integration.md) | 指令引导 | `tokenjuice install agentlink` | `AGENTS.md`；安装或卸载后运行 `agentlink sync` |
| <img width="48" height="48" src="../../docs/logos/agentloom.png" alt="Agentloom" /> | [Agentloom](../../docs/agentloom-integration.md) | 指令引导 | `tokenjuice install agentloom` | `.agents/rules/tokenjuice-agentloom.md`；安装或卸载后运行 `agentloom sync` |
| <img width="48" height="48" src="../../docs/logos/agents-cli.png" alt="agents-cli" /> | [agents-cli](../../docs/agents-cli-integration.md) | 指令引导 | `tokenjuice install agents-cli` | `~/.agents/memory/AGENTS.md`；安装或卸载后运行 `agents sync` |
| <img width="48" height="48" src="../../docs/logos/agentsge.png" alt="agents.ge" /> | [agents.ge](../../docs/agentsge-integration.md) | 指令引导 | `tokenjuice install agentsge` | `.agents/rules/tokenjuice-agentsge.md` |
| <img width="48" height="48" src="../../docs/logos/agents-md.png" alt="AGENTS.md" /> | [AGENTS.md](../../docs/agents-md-integration.md) | 指令引导 | `tokenjuice install agents-md` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/agentsmesh.png" alt="AgentsMesh" /> | [AgentsMesh](../../docs/agentsmesh-integration.md) | 指令引导 | `tokenjuice install agentsmesh` | `.agentsmesh/rules/tokenjuice.md`；安装或卸载后运行 `agentsmesh generate` |
| — | [AI Memory Protocol](../../docs/ai-memory-protocol-integration.md) | 指令引导 | `tokenjuice install ai-memory-protocol` | `.memories/memory/preferences.rst` |
| — | [ZCode](../../docs/zcode-integration.md) | 工具调用前包装 | `tokenjuice install zcode` | 用户级配置 `~/.zcode/cli/config.json`；使用原生智能体进行测试 |
| <img width="48" height="48" src="../../docs/logos/aictl.png" alt="aictl" /> | [aictl](../../docs/aictl-integration.md) | 指令引导 | `tokenjuice install aictl` | `AICTL.md` |
| <img width="48" height="48" src="../../docs/logos/aider.png" alt="Aider" /> | [Aider](../../docs/aider-integration.md) | 指令引导 | `tokenjuice install aider` | `CONVENTIONS.tokenjuice.md` |
| — | [Alma](../../docs/alma-integration.md) | 工具调用前运行的原生插件 | 将 `dist/hosts/alma/bundle/` 复制到 Alma 的插件目录 | 包装前台 Bash 命令。权限由 Alma 控制。已在 Linux 版 Alma Server 上测试。 |
| <img width="48" height="48" src="../../docs/logos/amazon-q.png" alt="Amazon Q Developer CLI / Kiro compatibility" /> | [Amazon Q Developer CLI / Kiro compatibility](../../docs/amazon-q-integration.md) | 指令引导 | `tokenjuice install amazon-q` | `.amazonq/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/amp.png" alt="Amp" /> | [Amp](../../docs/amp-integration.md) | 指令引导 | `tokenjuice install amp` | `AGENTS.md` / `AGENT.md` / `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/ante.png" alt="Antigma Ante" /> | [Antigma Ante](../../docs/ante-integration.md) | 指令引导 | `tokenjuice install ante` | 项目中的 `AGENTS.md` 或 `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/anywhere-agents.png" alt="anywhere-agents" /> | [anywhere-agents](../../docs/anywhere-agents-integration.md) | 指令引导 | `tokenjuice install anywhere-agents` | `AGENTS.local.md`；安装或卸载后运行 `anywhere-agents` |
| — | [AtomCode](../../docs/atomcode-integration.md) | 引导型技能 | `tokenjuice install atomcode` | 项目中的 `.atomcode/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/augment.png" alt="Augment" /> | [Augment](../../docs/augment-integration.md) | 指令引导 | `tokenjuice install augment` | `.augment/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/autoclaw.png" alt="AutoClaw" /> | [AutoClaw](../../docs/autoclaw-integration.md) | 手动配置技能 | 按[操作流程](../../packaging/skills/autoclaw/tokenjuice-instructions.md)创建自定义技能 | 在新对话中选择该技能；执行效果尚未验证 |
| <img width="48" height="48" src="../../docs/logos/avante.png" alt="Avante.nvim" /> | [Avante.nvim](../../docs/avante-integration.md) | 指令引导 | `tokenjuice install avante` | `avante.md` |
| <img width="48" height="48" src="../../docs/logos/baz.png" alt="Baz" /> | [Baz](../../docs/baz-integration.md) | 指令引导 | `tokenjuice install baz` | `.baz/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/bito.png" alt="Bito" /> | [Bito](../../docs/bito-integration.md) | 指令引导 | `tokenjuice install bito` | `.bito.yaml` / `.bito/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/blackbox.png" alt="Blackbox CLI" /> | [Blackbox CLI](../../docs/blackbox-integration.md) | 指令引导 | `tokenjuice install blackbox` | `.blackbox/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/blocks.png" alt="Blocks" /> | [Blocks](../../docs/blocks-integration.md) | 指令引导 | `tokenjuice install blocks` | `.agents/skills/tokenjuice-blocks/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/builder.png" alt="Builder" /> | [Builder](../../docs/builder-integration.md) | 指令引导 | `tokenjuice install builder` | `.builder/rules/tokenjuice.mdc` |
| <img width="48" height="48" src="../../docs/logos/charlie.png" alt="Charlie" /> | [Charlie](../../docs/charlie-integration.md) | 指令引导 | `tokenjuice install charlie` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/claude-code.png" alt="Claude Code" /> | [Claude Code](../../docs/spec.md#install-doctor-and-uninstall) | 工具调用前包装 | `tokenjuice install claude-code` | `~/.claude/settings.json` |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="Clawdbot" /> | [Clawdbot](../../docs/clawdbot-integration.md) | 指令引导 | `tokenjuice install clawdbot` | `skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cline.png" alt="Cline" /> | [Cline](../../docs/cline-integration.md) | 工具调用前包装 | `tokenjuice install cline` | 在受信任的工作区中，`~/.cline/hooks/PreToolUse` 会包装 `run_commands` |
| <img width="48" height="48" src="../../docs/logos/codeant.png" alt="CodeAnt" /> | [CodeAnt](../../docs/codeant-integration.md) | 指令引导 | `tokenjuice install codeant` | `.codeant/instructions.json` |
| <img width="48" height="48" src="../../docs/logos/codebuddy.png" alt="CodeBuddy" /> | [CodeBuddy](../../docs/codebuddy-integration.md) | 工具调用前包装 | `tokenjuice install codebuddy` | `~/.codebuddy/settings.json` |
| <img width="48" height="48" src="../../docs/logos/codebuff.png" alt="Codebuff" /> | [Codebuff](../../docs/codebuff-integration.md) | 指令引导 | `tokenjuice install codebuff` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/codegen.png" alt="Codegen" /> | [Codegen](../../docs/codegen-integration.md) | 指令引导 | `tokenjuice install codegen` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/coder-agents.png" alt="Coder Agents" /> | [Coder Agents](../../docs/coder-agents-integration.md) | 指令引导 | `tokenjuice install coder-agents` | `.agents/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/coderabbit.png" alt="CodeRabbit" /> | [CodeRabbit](../../docs/coderabbit-integration.md) | 指令引导 | `tokenjuice install coderabbit` | `.coderabbit.yaml` |
| <img width="48" height="48" src="../../docs/logos/codex-cli.png" alt="Codex CLI" /> | [Codex CLI](../../docs/codex-integration.md) | 显式包装 | `tokenjuice wrap -- <command>` | 如果 Codex 未提供退出状态，钩子会原样保留输出。要压缩输出，请显式包装命令。 |
| <img width="48" height="48" src="../../docs/logos/command-code.png" alt="Command Code" /> | [Command Code](../../docs/command-code-integration.md) | 显式包装 | `tokenjuice wrap -- <command>` | 追加式钩子已停用；仍可在指定范围内清理旧配置 |
| — | [Community Grok CLI](../../docs/grok-cli-integration.md) | 显式包装 | `tokenjuice wrap -- <command>` | [自动钩子已停用](../../docs/grok-cli-integration.md) |
| <img width="48" height="48" src="../../docs/logos/continue.png" alt="Continue" /> | [Continue](../../docs/continue-integration.md) | 指令引导 | `tokenjuice install continue` | `.continue/rules/tokenjuice.md` |
| — | [Craft Agents](../../docs/craft-agents-integration.md) | 引导型技能 | `tokenjuice install craft-agents <workspace-dir>` | 所选工作区中的 `skills/tokenjuice/SKILL.md`；须显式选择技能 |
| <img width="48" height="48" src="../../docs/logos/crush.png" alt="Crush" /> | [Crush](../../docs/crush-integration.md) | 指令引导 | `tokenjuice install crush` | `.crush/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cursor.png" alt="Cursor" /> | [Cursor](../../docs/cursor-integration.md) | 工具调用前包装 | `tokenjuice install cursor` | `~/.cursor/hooks.json` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="Deep Agents Code" /> | [Deep Agents Code](../../docs/deepagents-integration.md) | 指令引导 | `tokenjuice install deepagents` | `.deepagents/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/deepseek-harness.png" alt="DeepSeek Harness" /> | [DeepSeek Harness](../../docs/deepseek-harness-integration.md) | 原生插件 | `dsh plugin --profile PROFILE add <bundle>` | 使用随包提供的 `dist/hosts/deepseek-harness/bundle`；PTC 需要显式包装 |
| — | [DevEco Code](../../docs/deveco-integration.md) | 结果替换 | `tokenjuice install deveco` | 原生 Bash 插件（测试版）；尚待在正式发布的宿主版本上验收 |
| <img width="48" height="48" src="../../docs/logos/devin.png" alt="Devin for Terminal" /> | [Devin for Terminal](../../docs/devin-integration.md) | 工具调用前包装 | `tokenjuice install devin` | `.devin/hooks.v1.json` |
| <img width="48" height="48" src="../../docs/logos/docker-agent.png" alt="Docker Agent" /> | [Docker Agent](../../docs/docker-agent-integration.md) | 指令引导 | `tokenjuice install docker-agent` | `.docker-agent/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/dot-agents.png" alt="dot-agents" /> | [dot-agents](../../docs/dot-agents-integration.md) | 指令引导 | `tokenjuice install dot-agents` | `~/.agents/rules/global/rules.mdc`；安装或卸载后运行 `dot-agents sync` |
| <img width="48" height="48" src="../../docs/logos/doubao-work.png" alt="Doubao Work" /> | [Doubao Work](../../docs/doubao-work-integration.md) | 手动导入技能 | 导入随包提供的 [Doubao Work 技能](../../packaging/skills/doubao-work/tokenjuice/SKILL.md) | 通过个人文件或文件夹导入；原生执行尚未验证 |
| <img width="48" height="48" src="../../docs/logos/droid.png" alt="Droid (Factory CLI)" /> | [Droid (Factory CLI)](../../docs/droid-integration.md) | 工具调用前包装 | `tokenjuice install droid` | `~/.factory/hooks.json` 或旧版设置 |
| — | [Empryo / SoulForge](../../docs/empryo-integration.md) | 工具调用前包装 | `tokenjuice install empryo`（别名 `soulforge`） | 项目级钩子位于 `.soulforge/config.json`。请查阅[输出限制](../../docs/empryo-integration.md#native-acceptance-and-limits)。 |
| <img width="48" height="48" src="../../docs/logos/eca.png" alt="ECA" /> | [ECA](../../docs/eca-integration.md) | 指令引导 | `tokenjuice install eca` | `.eca/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/elyra.png" alt="Elyra" /> | [Elyra](../../docs/elyra-integration.md) | 指令引导 | `tokenjuice install elyra` | `.elyra/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/fastmcp.png" alt="FastMCP" /> | [FastMCP](../../docs/framework-integrations.md#fastmcp) | Python 中间件 | `pip install 'tokenjuice-integrations[fastmcp]'` | 将 `TokenjuiceMiddleware` 添加到服务器或代理；仅处理经其路由的 MCP 流量 |
| <img width="48" height="48" src="../../docs/logos/firebase-studio.png" alt="Firebase Studio" /> | [Firebase Studio](../../docs/firebase-studio-integration.md) | 指令引导 | `tokenjuice install firebase-studio` | `.idx/airules.md` |
| <img width="48" height="48" src="../../docs/logos/forgecode.png" alt="ForgeCode" /> | [ForgeCode](../../docs/forgecode-integration.md) | 指令引导 | `tokenjuice install forgecode` | `AGENTS.md` |
| — | [fx](../../docs/fx-integration.md) | 指令引导 | `tokenjuice install fx` | 项目中的 `AGENTS.md`；如需使用其他工作区，请设置 `FX_PROJECT_DIR` |
| <img width="48" height="48" src="../../docs/logos/gemini-cli.png" alt="Gemini CLI" /> | [Gemini CLI](../../docs/gemini-cli-integration.md) | 工具调用前包装 | `tokenjuice install gemini-cli` | `~/.gemini/settings.json`；通过 `BeforeTool` 包装命令 |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot CLI" /> | [GitHub Copilot CLI](../../docs/copilot-cli-integration.md) | 结果替换 | `tokenjuice install copilot-cli` | 用户级钩子位于 `$COPILOT_HOME/hooks/tokenjuice-cli.json`，仅处理执行成功的 Bash 命令结果 |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot coding agent" /> | [GitHub Copilot coding agent](../../docs/copilot-agent-integration.md) | 结果替换 | `tokenjuice install copilot-agent` | `.github/hooks/tokenjuice-agent.json` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot SDK" /> | [GitHub Copilot SDK](../../docs/framework-integrations.md#github-copilot-sdk) | SDK 结果钩子 | `createCopilotSdkHooks()` 来自 `tokenjuice/copilot-sdk` | 与应用的 `onPostToolUse` 钩子组合使用；仅处理执行成功的 Bash 命令结果 |
| <img width="48" height="48" src="../../docs/logos/gitlab-duo.png" alt="GitLab Duo Agent Platform" /> | [GitLab Duo Agent Platform](../../docs/gitlab-duo-integration.md) | 指令引导 | `tokenjuice install gitlab-duo` | `.gitlab/duo/chat-rules.md` |
| <img width="48" height="48" src="../../docs/logos/antigravity.png" alt="Google Antigravity" /> | [Google Antigravity](../../docs/antigravity-integration.md) | 指令引导 | `tokenjuice install antigravity` | `.agents/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/goose.png" alt="Goose" /> | [Goose](../../docs/goose-integration.md) | 指令引导 | `tokenjuice install goose` | `.goosehints` |
| <img width="48" height="48" src="../../docs/logos/gptme.png" alt="gptme" /> | [gptme](../../docs/gptme-integration.md) | 指令引导 | `tokenjuice install gptme` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/greptile.png" alt="Greptile" /> | [Greptile](../../docs/greptile-integration.md) | 指令引导 | `tokenjuice install greptile` | `.greptile/rules.md` |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Bot" /> | [Grok Bot](../../docs/grok-bot-integration.md) | 指令引导（实验性） | `tokenjuice install grok-bot` | 实验性本地规则；[云端技能配置流程](../../docs/grok-bot-integration.md) |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Build" /> | [Grok Build](../../docs/grok-build-integration.md) | 指令引导 | `tokenjuice install grok-build` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/hermes.png" alt="Hermes" /> | [Hermes](../../docs/framework-integrations.md#hermes) | 原生插件 | 复制随包提供的插件包，然后运行 `hermes plugins enable tokenjuice` | 原生用户插件目录；`transform_terminal_output` |
| <img width="48" height="48" src="../../docs/logos/bob.png" alt="IBM Bob Shell" /> | [IBM Bob Shell](../../docs/bob-integration.md) | 指令引导 | `tokenjuice install bob` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jean2.png" alt="Jean2" /> | [Jean2](../../docs/jean2-integration.md) | 指令引导 | `tokenjuice install jean2` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jetbrains-ai.png" alt="JetBrains AI Assistant" /> | [JetBrains AI Assistant](../../docs/jetbrains-ai-integration.md) | 指令引导 | `tokenjuice install jetbrains-ai` | `.aiassistant/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/jules.png" alt="Jules" /> | [Jules](../../docs/jules-integration.md) | 指令引导 | `tokenjuice install jules` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/junie.png" alt="Junie" /> | [Junie](../../docs/junie-integration.md) | 指令引导 | `tokenjuice install junie` | `.junie/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/kilo.png" alt="Kilo Code" /> | [Kilo Code](../../docs/kilo-integration.md) | 指令引导 | `tokenjuice install kilo` | `kilo.jsonc` 或 `.kilo/kilo.jsonc` + `.kilo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/kimi-code-cli.png" alt="Kimi Code CLI" /> | [Kimi Code CLI](../../docs/kimi-integration.md) | 显式包装 | `tokenjuice wrap -- <command>` | [自动钩子已停用](../../docs/kimi-integration.md) |
| <img width="48" height="48" src="../../docs/logos/kiro.png" alt="Kiro" /> | [Kiro](../../docs/kiro-integration.md) | 指令引导 | `tokenjuice install kiro` | `.kiro/steering/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/knowns.png" alt="Knowns" /> | [Knowns](../../docs/knowns-integration.md) | 指令引导 | `tokenjuice install knowns` | `KNOWNS.md` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="LangChain" /> | [LangChain](../../docs/framework-integrations.md#langchain) | Python 中间件 | `pip install 'tokenjuice-integrations[langchain]'` | 添加 `TokenjuiceMiddleware` 并显式指定 shell 结果解码器 |
| — | [LeanCTL](../../docs/leanctl-integration.md) | 指令引导 | `tokenjuice install leanctl` | `.leanctl/instructions.md` |
| <img width="48" height="48" src="../../docs/logos/localcode.png" alt="LocalCode" /> | [LocalCode](../../docs/localcode-integration.md) | 按需调用的工具（测试版） | `tokenjuice install localcode` | `~/.localcode/plugins/tokenjuice/` |
| <img width="48" height="48" src="../../docs/logos/mastra.png" alt="Mastra" /> | [Mastra](../../docs/framework-integrations.md#mastra) | 输出处理器 | `createMastraProcessor()` 来自 `tokenjuice/mastra` | 添加到 `outputProcessors`，并由应用提供解码和替换回调函数 |
| <img width="48" height="48" src="../../docs/logos/mcp-agent.png" alt="mcp-agent" /> | [mcp-agent](../../docs/mcp-agent-integration.md) | 指令引导 | `tokenjuice install mcp-agent` | `.mcp-agent/agents/tokenjuice.md` |
| — | [miniQ](../../docs/miniq-integration.md) | 引导型技能 | `tokenjuice install miniq` | 项目中的 `.miniq/skills`；尚未在实际环境中验证技能发现与执行 |
| <img width="48" height="48" src="../../docs/logos/mini-swe-agent.png" alt="mini-SWE-agent" /> | [mini-SWE-agent](../../docs/mini-swe-agent-integration.md) | 指令引导 | `tokenjuice install mini-swe-agent` | `.mini-swe-agent/tokenjuice.yaml` |
| — | [MiniMax Code](../../docs/minimax-code-integration.md) | 原生插件 / 工具调用前包装 | 将随包提供的插件复制到当前启用的本地插件目录，然后运行 `mcode plugin enable tokenjuice@local` | 仅限前台 Bash 命令；尚未验证宿主能否原生加载插件，以及模型能否收到处理后的结果 |
| — | [MiMo Code](../../docs/mimo-code-integration.md) | 结果替换（测试版） | `tokenjuice install mimo-code` | `tool.execute.after` 会压缩执行成功的 Bash 命令的输出，并保留退出状态 |
| <img width="48" height="48" src="../../docs/logos/mistral-vibe.png" alt="Mistral Vibe" /> | [Mistral Vibe](../../docs/mistral-vibe-integration.md) | 指令引导 | `tokenjuice install mistral-vibe` | `AGENTS.md` |
| — | [Muse Code](../../docs/muse-code-integration.md) | 指令引导 | `tokenjuice install muse-code` | 项目技能位于 `.agents/skills/tokenjuice/SKILL.md`；宿主能否自动发现该技能尚待验证 |
| <img width="48" height="48" src="../../docs/logos/mux-xum.png" alt="Mux / Xum" /> | [Mux / Xum](../../docs/mux-integration.md) | 显式包装 | `tokenjuice wrap -- <command>` | [自动钩子已停用](../../docs/mux-integration.md) |
| — | [nanobot](../../docs/nanobot-integration.md) | 指令引导 | `tokenjuice install nanobot` | `<workspace>/skills/tokenjuice/SKILL.md`；如需自定义工作区，请设置 `NANOBOT_WORKSPACE` |
| — | [NovaKit CLI](../../docs/novakit-integration.md) | 指令引导 | `tokenjuice install novakit` | `NOVAKIT.md` |
| — | [Snow CLI](../../docs/snow-cli-integration.md) | 结果替换（测试版） | `tokenjuice install snow-cli` | `afterToolCall` 会压缩成功执行的终端命令的标准输出，并原样保留标准错误输出 |
| — | [Paimon](../../docs/paimon-integration.md) | 引导型技能 | `tokenjuice install paimon` | 原生用户级技能；尚待在实际环境中验收 |
| — | [Mister Morph](../../docs/mister-morph-integration.md) | 引导型技能 | `tokenjuice install mister-morph` | 原生用户级技能；尚待在实际环境中验收 |
| — | [Shelley](../../docs/shelley-integration.md) | 引导型技能 | `tokenjuice install shelley` | 原生用户级技能；尚待在实际环境中验收 |
| <img width="48" height="48" src="../../docs/logos/ona.png" alt="Ona Agent" /> | [Ona Agent](../../docs/ona-integration.md) | 指令引导 | `tokenjuice install ona` | `.ona/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/open-interpreter.png" alt="Open Interpreter" /> | [Open Interpreter](../../docs/open-interpreter-integration.md) | 指令引导 | `tokenjuice install open-interpreter` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/openwebui.png" alt="Open WebUI" /> | [Open WebUI](../../docs/openwebui-integration.md) | 手动导入工具（测试版） | `tokenjuice install openwebui` | `.openwebui/tools/tokenjuice_compact.py`；然后在 Workspace Tools 中导入 |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="OpenClaw" /> | [OpenClaw](https://docs.openclaw.ai/tools/tokenjuice) | 外部插件 | `openclaw plugins install @openclaw/tokenjuice` | `~/.openclaw/openclaw.json`；启用插件并重启 Gateway（见下文） |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V1" /> | [OpenCode V1](../../docs/spec.md#install-doctor-and-uninstall) | 结果替换 | `tokenjuice install opencode` | `~/.config/opencode/plugins/tokenjuice.js` |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V2" /> | [OpenCode V2](../../docs/opencode-v2-integration.md) | 结果替换 | `tokenjuice install opencode-v2` | 压缩前台 `shell` 命令的结果。请在运行服务器的机器上安装 V2 插件。 |
| — | [oh-my-pi (omp)](../../docs/omp-integration.md) | 原生包扩展 | `omp plugin install tokenjuice` | 通过 OMP 包扩展压缩成功执行的前台 Bash 命令的结果 |
| — | [OpenHanako / HanaAgent](../../docs/openhanako-integration.md) | 原生结果处理插件 | 将 `dist/hosts/openhanako/bundle/` 复制到 Hana 的插件目录 | 已在 Linux 版 app-core 上验证对已完成的 `exec_command` 调用结果的处理。桌面端和 PTY 会话尚未验证。 |
| <img width="48" height="48" src="../../docs/logos/openhands.png" alt="OpenHands" /> | [OpenHands](../../docs/openhands-integration.md) | 显式包装 | `tokenjuice wrap -- <command>` | 手动包装；[清理旧版钩子](../../docs/openhands-integration.md) |
| — | [OmO](../../docs/omo-integration.md) | 结果替换 | `tokenjuice install omo` | 独立版 OmO 处理顶层 Bash 命令的结果，原样保留文件读取内容、原始输出和失败结果 |
| <img width="48" height="48" src="../../docs/logos/pi.png" alt="pi" /> | [pi](../../docs/spec.md#install-doctor-and-uninstall) | 结果替换 | `tokenjuice install pi` | `~/.pi/agent/extensions/tokenjuice.js` |
| — | [pi-go](../../docs/pi-go-integration.md) | 指令引导 | `tokenjuice install pi-go` | `.pi/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/plandex.png" alt="Plandex" /> | [Plandex](../../docs/plandex-integration.md) | 指令引导 | `tokenjuice install plandex` | `PLANDEX.tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/qclaw.png" alt="QClaw" /> | [QClaw](../../docs/qclaw-migration.md) | 仅支持迁移 | 按 WorkBuddy 迁移指南操作 | 不提供 QClaw 钩子安装程序；需单独验证 WorkBuddy |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder (guidance)" /> | [Qoder (guidance)](../../docs/qoder-integration.md) | 指令引导 | `tokenjuice install qoder` | `AGENTS.md`；如需使用结果替换钩子，请使用 `qoder-cli` |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder CLI" /> | [Qoder CLI](../../docs/qoder-integration.md) | 结果替换 | `tokenjuice install qoder-cli` | 原生 `PostToolUse`；与下方 Qoder 的指令引导相互独立 |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="QoderWork skills" /> | [QoderWork skills](../../docs/qoderwork-integration.md) | 指令引导 | `tokenjuice install qoderwork` | 引导型技能位于 `~/.qoderwork/skills/tokenjuice/SKILL.md` |
| — | [QwenPaw](../../docs/qwenpaw-integration.md) | 通过工作区技能引导 | 导入[随包提供的技能](../../packaging/skills/qwenpaw/tokenjuice/SKILL.md)时，请使用 QwenPaw 的 `--agent-id` 参数 | 须显式选择工作区；原生导入和命令执行尚未验证 |
| <img width="48" height="48" src="../../docs/logos/qodo.png" alt="Qodo Code Review" /> | [Qodo Code Review](../../docs/qodo-integration.md) | 指令引导 | `tokenjuice install qodo` | `.pr_agent.toml` |
| <img width="48" height="48" src="../../docs/logos/qwen-code.png" alt="Qwen Code" /> | [Qwen Code](../../docs/qwen-code-integration.md) | 工具调用前包装 | `tokenjuice install qwen-code` | `.qwen/settings.json` |
| <img width="48" height="48" src="../../docs/logos/qwenwork.png" alt="QwenWork" /> | [QwenWork](../../docs/qwenwork-integration.md) | 指令引导 | `tokenjuice install qwenwork` | 引导型技能位于 `~/.qwenwork/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/replit.png" alt="Replit Agent" /> | [Replit Agent](../../docs/replit-integration.md) | 指令引导 | `tokenjuice install replit` | `replit.md` |
| <img width="48" height="48" src="../../docs/logos/roo.png" alt="Roo Code" /> | [Roo Code](../../docs/roo-integration.md) | 指令引导 | `tokenjuice install roo` | `.roo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/rovo.png" alt="Rovo Dev CLI" /> | [Rovo Dev CLI](../../docs/rovo-integration.md) | 指令引导 | `tokenjuice install rovo` | `AGENTS.md` |
| — | [Ruler](../../docs/ruler-integration.md) | 指令引导 | `tokenjuice install ruler` | `.ruler/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/stagewise.png" alt="Stagewise" /> | [Stagewise](../../docs/stagewise-integration.md) | 指令引导 | `tokenjuice install stagewise` | `.stagewise/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/swe-agent.png" alt="SWE-agent" /> | [SWE-agent](../../docs/swe-agent-integration.md) | 指令引导 | `tokenjuice install swe-agent` | `.swe-agent/tokenjuice.yaml` |
| <img width="48" height="48" src="../../docs/logos/t3-code.png" alt="T3 Code" /> | [T3 Code](../../docs/t3-code-integration.md) | 提供方集成 | 配置所选的提供方（Codex、Claude Code 或 OpenCode） | 在执行工具的机器上安装；不提供独立的 T3 安装程序 |
| <img width="48" height="48" src="../../docs/logos/tabby.png" alt="Tabby" /> | [Tabby](../../docs/tabby-integration.md) | 指令引导 | `tokenjuice install tabby` | `~/.tabby/config.toml` |
| <img width="48" height="48" src="../../docs/logos/tabnine.png" alt="Tabnine CLI" /> | [Tabnine CLI](../../docs/tabnine-integration.md) | 指令引导 | `tokenjuice install tabnine` | `TABNINE.md` |
| <img width="48" height="48" src="../../docs/logos/trae.png" alt="Trae" /> | [Trae](../../docs/trae-integration.md) | 指令引导 | `tokenjuice install trae` | `.trae/rules/project_rules.md` |
| — | [Tuanjie Codely CLI](../../docs/codely-cli-integration.md) | 工具调用前包装 | `tokenjuice install codely-cli` | `~/.codely-cli/settings.json`；测试版，单次执行模式受策略限制。模型能否收到处理后的结果以及 Cowork 桌面端的行为均尚未验证 |
| <img width="48" height="48" src="../../docs/logos/uipath.png" alt="UiPath for Coding Agents" /> | [UiPath for Coding Agents](../../docs/uipath-integration.md) | 指令引导 | `tokenjuice install uipath` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="VS Code Copilot Chat (Local)" /> | [VS Code Copilot Chat (Local)](../../docs/vscode-copilot-integration.md) | 工具调用前包装 | `tokenjuice install vscode-copilot` | `~/.copilot/hooks/tokenjuice-vscode.json` |
| <img width="48" height="48" src="../../docs/logos/warp.png" alt="Warp" /> | [Warp](../../docs/warp-integration.md) | 指令引导 | `tokenjuice install warp` | `AGENTS.md` / `WARP.md` |
| <img width="48" height="48" src="../../docs/logos/windsurf.png" alt="Windsurf" /> | [Windsurf](../../docs/windsurf-integration.md) | 指令引导 | `tokenjuice install windsurf` | `.windsurf/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/workbuddy.png" alt="WorkBuddy" /> | [WorkBuddy](../../docs/workbuddy-integration.md) | 手动导入技能 | 导入随包提供的 [WorkBuddy 技能](../../packaging/skills/workbuddy/tokenjuice/SKILL.md) | 桌面端的导入和执行尚未验证；与 CodeBuddy CLI 相互独立 |
| <img width="48" height="48" src="../../docs/logos/zed.png" alt="Zed" /> | [Zed](../../docs/zed-integration.md) | 指令引导 | `tokenjuice install zed` | `.rules` |
| <img width="48" height="48" src="../../docs/logos/zencoder.png" alt="Zencoder" /> | [Zencoder](../../docs/zencoder-integration.md) | 指令引导 | `tokenjuice install zencoder` | `.zencoder/rules/tokenjuice.md` |

标志图片保存在本地，四周留白，适配浅色和深色主题。破折号表示暂无经核实的项目标志，详见[标志来源与规范](../../docs/logos/README.md)。

### 安装说明

以 Claude Code 为例，它会在工具调用前包装命令：

```bash
tokenjuice install claude-code
tokenjuice doctor claude-code
```

请按相应指南的要求重启宿主或新建会话。
doctor 检查通过只能确认托管配置无误，不能证明宿主已加载该配置或已将压缩后的输出传给模型。
运行 `tokenjuice uninstall claude-code` 即可移除由 tokenjuice 管理的集成配置。

OpenClaw 使用外部插件 `@openclaw/tokenjuice`：

```bash
openclaw plugins install @openclaw/tokenjuice
openclaw config set plugins.entries.tokenjuice.enabled true
openclaw gateway restart
```

请选择与当前 OpenClaw 版本匹配的插件。有关宿主兼容性，请参阅 [OpenClaw 指南](https://docs.openclaw.ai/tools/tokenjuice)。

OpenClaw 适配器只压缩 shell 执行结果，不压缩 Code Mode 的 JavaScript 执行结果。
带有 `code` 字段的 Code Mode 输入会原样传递，即使 OpenClaw
还通过别名字段 `command` 提供了同一段 JavaScript 代码，也不会压缩。对于真正的 shell `command` 输入，
仍按常规方式压缩输出，并保留对查看类命令输出的保护。

## 命令

```bash
tokenjuice --help
tokenjuice reduce build.log
tokenjuice reduce-json result.json
tokenjuice wrap -- pnpm test
tokenjuice wrap --keep-failures -- pnpm test
tokenjuice wrap --raw -- git status
tokenjuice wrap --store -- pnpm test
tokenjuice doctor hooks
tokenjuice stats --timezone utc
tokenjuice verify --fixtures
tokenjuice discover
```

`reduce` 压缩已有文本。`wrap` 运行命令并压缩捕获到的输出。
`reduce-json` 为适配器提供机器可读的通信协议。
有关选项、JSON 消息封装、规则和存储行为，请参阅[规范](../../docs/spec.md)。

## 输出与存储

各宿主集成均原样保留从文件中读取的内容，并按各自文档中说明的策略压缩符合条件的输出。
使用 `--keep-failures` 可在捕获上限内保留失败命令的标准输出、标准错误输出和退出状态。
在工具调用前自动包装命令时，会启用此选项。

`--raw` 及其别名 `--full` 会跳过压缩，但仍受捕获上限约束。默认上限为 `4mb`。
如需捕获更多内容，请调高 `--max-capture-bytes` 的值。

默认不保存原始输出。如需将其存为产物，请使用 `--store`。
Pi 扩展是个例外：它会保存每次改写前的原始字节，方便你通过 `tokenjuice cat <artifact-id>` 取回。
设置 `TOKENJUICE_ARTIFACT_DIR` 可指定产物目录。

统计功能将元数据分段存储，每段都有大小上限。`tokenjuice stats --limit 1000` 会标明统计结果仅覆盖部分数据，并返回下一页的游标。
设置 `TOKENJUICE_STATS=off` 或传入 `--no-stats` 可禁止写入元数据和钩子调试遥测数据。

规则依次从内置规则集、`~/.config/tokenjuice/rules` 和 `.tokenjuice/rules` 加载。
后加载的规则会覆盖先前加载的同 ID 规则。你可以查看[适用于 Lean、TLA+ 和开发工具的内置检查](../../docs/rules.md#built-in-checks-and-proof-tools)，
或[编写自己的规则](../../docs/rules.md#shape)。

## 文档

- [文档索引](../../docs/README.md) — 所有集成指南和参考文档
- [智能体运行环境与框架目录](#智能体运行环境与框架目录) — 配置方式和配置位置
- [支持与验证](../../docs/adapter-support-matrix.md) — 验证依据和验收范围的限制
- [规范](../../docs/spec.md) — CLI、适配器协议、输出压缩与存储
- [贡献指南](../../CONTRIBUTING.md) — 开发与验证
- [安全](../../SECURITY.md) — 私下报告安全漏洞

💙 由 [Vincent Koc](https://github.com/vincentkoc) 开发。
