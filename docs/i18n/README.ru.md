<img src="../../docs/tokenjuice.jpg" alt="Баннер tokenjuice"/>

# tokenjuice 🧃

Лёгкий способ сократить вывод команд для агентов, которые часто работают в терминале.

[![npm](https://img.shields.io/npm/v/tokenjuice)](https://www.npmjs.com/package/tokenjuice)
[![Непрерывная интеграция](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml)
[![Лицензия MIT](https://img.shields.io/github/license/vincentkoc/tokenjuice)](https://github.com/vincentkoc/tokenjuice/blob/main/LICENSE)
[![Поддержать](https://img.shields.io/badge/Sponsor-30363D?logo=githubsponsors&logoColor=EA4AAA)](https://github.com/sponsors/vincentkoc)

[English](https://github.com/vincentkoc/tokenjuice/blob/main/README.md) · [简体中文](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.zh-CN.md) · [日本語](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ja.md) · [한국어](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ko.md) · [Español](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.es.md) · [Français](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.fr.md) · [Deutsch](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.de.md) · **Русский**

tokenjuice запускает команды с большим объёмом вывода и возвращает агенту сокращённый детерминированный результат.
По правилам в формате JSON tokenjuice составляет краткие сводки по спискам, результатам тестов, журналам сборки и другому выводу терминала.
CLI и интеграции с хостами используют общее ядро.

## Установка

Требуется **Node.js 22 или новее**.

```bash
npm install -g tokenjuice
tokenjuice --version
tokenjuice wrap -- git status
```

Другие пакетные менеджеры:

```bash
pnpm add -g tokenjuice
yarn global add tokenjuice
```

Через Homebrew:

```bash
brew tap vincentkoc/tap
brew install tokenjuice
```

Артефакты релизов и пакеты для Linux описаны в разделе [Распространение](../../docs/distribution.md).

## Интеграции с хостами

В каталоге ниже представлены среды запуска агентов в CLI и редакторах, настольные клиенты, форматы инструкций и адаптеры для фреймворков.
Каждое название ведёт к руководству по настройке. **Обёртка перед вызовом инструмента** изменяет команду до запуска. При **замене результата** сокращается уже полученный вывод. **Инструкции** предлагают агенту вызвать `tokenjuice wrap`, но не запускают его автоматически.
Ручной импорт, хуки, снятые с поддержки, и экспериментальные способы интеграции отмечены отдельно.

Проверенные версии и известные пробелы указаны в [матрице поддержки](../../docs/adapter-support-matrix.md). В [перечне проверок](../../docs/verification-inventory.md) указаны все цели установки и их псевдонимы.
Успешная проверка doctor подтверждает только наличие управляемой конфигурации, но не то, что хост загрузил её или модель получила вывод.

### Каталог сред запуска агентов и фреймворков

| Логотип | Среда запуска / клиент / фреймворк | Интеграция | Настройка | Конфигурация / ограничения |
| --- | --- | --- | --- | --- |
| <img width="48" height="48" src="../../docs/logos/adal.png" alt="AdaL CLI" /> | [AdaL CLI](../../docs/adal-integration.md) | Инструкции | `tokenjuice install adal` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/aether.png" alt="Aether" /> | [Aether](../../docs/aether-integration.md) | Инструкции | `tokenjuice install aether` | `.aether/tokenjuice.md` / `.aether/settings.json` |
| <img width="48" height="48" src="../../docs/logos/agent-layer.png" alt="Agent Layer" /> | [Agent Layer](../../docs/agent-layer-integration.md) | Инструкции | `tokenjuice install agent-layer` | `.agent-layer/instructions/tokenjuice.md`; после установки или удаления выполните `al sync` |
| — | [AgentInit](../../docs/agentinit-integration.md) | Инструкции | `tokenjuice install agentinit` | `AGENTS.md`; после установки или удаления выполните `agentinit sync` |
| <img width="48" height="48" src="../../docs/logos/agentlink.png" alt="Agentlink" /> | [Agentlink](../../docs/agentlink-integration.md) | Инструкции | `tokenjuice install agentlink` | `AGENTS.md`; после установки или удаления выполните `agentlink sync` |
| <img width="48" height="48" src="../../docs/logos/agentloom.png" alt="Agentloom" /> | [Agentloom](../../docs/agentloom-integration.md) | Инструкции | `tokenjuice install agentloom` | `.agents/rules/tokenjuice-agentloom.md`; после установки или удаления выполните `agentloom sync` |
| <img width="48" height="48" src="../../docs/logos/agents-cli.png" alt="agents-cli" /> | [agents-cli](../../docs/agents-cli-integration.md) | Инструкции | `tokenjuice install agents-cli` | `~/.agents/memory/AGENTS.md`; после установки или удаления выполните `agents sync` |
| <img width="48" height="48" src="../../docs/logos/agentsge.png" alt="agents.ge" /> | [agents.ge](../../docs/agentsge-integration.md) | Инструкции | `tokenjuice install agentsge` | `.agents/rules/tokenjuice-agentsge.md` |
| <img width="48" height="48" src="../../docs/logos/agents-md.png" alt="AGENTS.md" /> | [AGENTS.md](../../docs/agents-md-integration.md) | Инструкции | `tokenjuice install agents-md` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/agentsmesh.png" alt="AgentsMesh" /> | [AgentsMesh](../../docs/agentsmesh-integration.md) | Инструкции | `tokenjuice install agentsmesh` | `.agentsmesh/rules/tokenjuice.md`; после установки или удаления выполните `agentsmesh generate` |
| — | [AI Memory Protocol](../../docs/ai-memory-protocol-integration.md) | Инструкции | `tokenjuice install ai-memory-protocol` | `.memories/memory/preferences.rst` |
| — | [ZCode](../../docs/zcode-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install zcode` | Пользовательская конфигурация `~/.zcode/cli/config.json`; тестовая фикстура для нативного агента |
| <img width="48" height="48" src="../../docs/logos/aictl.png" alt="aictl" /> | [aictl](../../docs/aictl-integration.md) | Инструкции | `tokenjuice install aictl` | `AICTL.md` |
| <img width="48" height="48" src="../../docs/logos/aider.png" alt="Aider" /> | [Aider](../../docs/aider-integration.md) | Инструкции | `tokenjuice install aider` | `CONVENTIONS.tokenjuice.md` |
| — | [Alma](../../docs/alma-integration.md) | Нативный плагин для обработки команд перед вызовом инструмента | Скопируйте `dist/hosts/alma/bundle/` в каталог плагинов Alma | Оборачивает команды Bash, выполняемые на переднем плане. Разрешениями управляет Alma. Проверено на Alma Server под Linux. |
| <img width="48" height="48" src="../../docs/logos/amazon-q.png" alt="Amazon Q Developer CLI / Kiro compatibility" /> | [Amazon Q Developer CLI / Kiro compatibility](../../docs/amazon-q-integration.md) | Инструкции | `tokenjuice install amazon-q` | `.amazonq/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/amp.png" alt="Amp" /> | [Amp](../../docs/amp-integration.md) | Инструкции | `tokenjuice install amp` | `AGENTS.md` / `AGENT.md` / `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/ante.png" alt="Antigma Ante" /> | [Antigma Ante](../../docs/ante-integration.md) | Инструкции | `tokenjuice install ante` | `AGENTS.md` или `CLAUDE.md` в проекте |
| <img width="48" height="48" src="../../docs/logos/anywhere-agents.png" alt="anywhere-agents" /> | [anywhere-agents](../../docs/anywhere-agents-integration.md) | Инструкции | `tokenjuice install anywhere-agents` | `AGENTS.local.md`; после установки или удаления выполните `anywhere-agents` |
| — | [AtomCode](../../docs/atomcode-integration.md) | Навык с инструкциями | `tokenjuice install atomcode` | `.atomcode/skills/tokenjuice/SKILL.md` в проекте |
| <img width="48" height="48" src="../../docs/logos/augment.png" alt="Augment" /> | [Augment](../../docs/augment-integration.md) | Инструкции | `tokenjuice install augment` | `.augment/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/autoclaw.png" alt="AutoClaw" /> | [AutoClaw](../../docs/autoclaw-integration.md) | Ручная настройка навыка | Создайте собственный навык по [пошаговой инструкции](../../packaging/skills/autoclaw/tokenjuice-instructions.md) | Выберите навык в новом диалоге; выполнение не проверено |
| <img width="48" height="48" src="../../docs/logos/avante.png" alt="Avante.nvim" /> | [Avante.nvim](../../docs/avante-integration.md) | Инструкции | `tokenjuice install avante` | `avante.md` |
| <img width="48" height="48" src="../../docs/logos/baz.png" alt="Baz" /> | [Baz](../../docs/baz-integration.md) | Инструкции | `tokenjuice install baz` | `.baz/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/bito.png" alt="Bito" /> | [Bito](../../docs/bito-integration.md) | Инструкции | `tokenjuice install bito` | `.bito.yaml` / `.bito/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/blackbox.png" alt="Blackbox CLI" /> | [Blackbox CLI](../../docs/blackbox-integration.md) | Инструкции | `tokenjuice install blackbox` | `.blackbox/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/blocks.png" alt="Blocks" /> | [Blocks](../../docs/blocks-integration.md) | Инструкции | `tokenjuice install blocks` | `.agents/skills/tokenjuice-blocks/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/builder.png" alt="Builder" /> | [Builder](../../docs/builder-integration.md) | Инструкции | `tokenjuice install builder` | `.builder/rules/tokenjuice.mdc` |
| <img width="48" height="48" src="../../docs/logos/charlie.png" alt="Charlie" /> | [Charlie](../../docs/charlie-integration.md) | Инструкции | `tokenjuice install charlie` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/claude-code.png" alt="Claude Code" /> | [Claude Code](../../docs/spec.md#install-doctor-and-uninstall) | Обёртка перед вызовом инструмента | `tokenjuice install claude-code` | `~/.claude/settings.json` |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="Clawdbot" /> | [Clawdbot](../../docs/clawdbot-integration.md) | Инструкции | `tokenjuice install clawdbot` | `skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cline.png" alt="Cline" /> | [Cline](../../docs/cline-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install cline` | `~/.cline/hooks/PreToolUse` оборачивает вызовы `run_commands` в доверенных рабочих пространствах |
| <img width="48" height="48" src="../../docs/logos/codeant.png" alt="CodeAnt" /> | [CodeAnt](../../docs/codeant-integration.md) | Инструкции | `tokenjuice install codeant` | `.codeant/instructions.json` |
| <img width="48" height="48" src="../../docs/logos/codebuddy.png" alt="CodeBuddy" /> | [CodeBuddy](../../docs/codebuddy-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install codebuddy` | `~/.codebuddy/settings.json` |
| <img width="48" height="48" src="../../docs/logos/codebuff.png" alt="Codebuff" /> | [Codebuff](../../docs/codebuff-integration.md) | Инструкции | `tokenjuice install codebuff` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/codegen.png" alt="Codegen" /> | [Codegen](../../docs/codegen-integration.md) | Инструкции | `tokenjuice install codegen` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/coder-agents.png" alt="Coder Agents" /> | [Coder Agents](../../docs/coder-agents-integration.md) | Инструкции | `tokenjuice install coder-agents` | `.agents/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/coderabbit.png" alt="CodeRabbit" /> | [CodeRabbit](../../docs/coderabbit-integration.md) | Инструкции | `tokenjuice install coderabbit` | `.coderabbit.yaml` |
| <img width="48" height="48" src="../../docs/logos/codex-cli.png" alt="Codex CLI" /> | [Codex CLI](../../docs/codex-integration.md) | Явный вызов обёртки | `tokenjuice wrap -- <command>` | Если Codex не передаёт код завершения, хук оставляет вывод без изменений. Чтобы сократить вывод, вызовите обёртку явно. |
| <img width="48" height="48" src="../../docs/logos/command-code.png" alt="Command Code" /> | [Command Code](../../docs/command-code-integration.md) | Явный вызов обёртки | `tokenjuice wrap -- <command>` | Поддержка хука, добавлявшего контекст, прекращена. По-прежнему можно выборочно удалить старые настройки |
| — | [Community Grok CLI](../../docs/grok-cli-integration.md) | Явный вызов обёртки | `tokenjuice wrap -- <command>` | [Поддержка автоматического хука прекращена](../../docs/grok-cli-integration.md) |
| <img width="48" height="48" src="../../docs/logos/continue.png" alt="Continue" /> | [Continue](../../docs/continue-integration.md) | Инструкции | `tokenjuice install continue` | `.continue/rules/tokenjuice.md` |
| — | [Craft Agents](../../docs/craft-agents-integration.md) | Навык с инструкциями | `tokenjuice install craft-agents <workspace-dir>` | `skills/tokenjuice/SKILL.md` в выбранном рабочем пространстве; требуется явный выбор |
| <img width="48" height="48" src="../../docs/logos/crush.png" alt="Crush" /> | [Crush](../../docs/crush-integration.md) | Инструкции | `tokenjuice install crush` | `.crush/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cursor.png" alt="Cursor" /> | [Cursor](../../docs/cursor-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install cursor` | `~/.cursor/hooks.json` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="Deep Agents Code" /> | [Deep Agents Code](../../docs/deepagents-integration.md) | Инструкции | `tokenjuice install deepagents` | `.deepagents/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/deepseek-harness.png" alt="DeepSeek Harness" /> | [DeepSeek Harness](../../docs/deepseek-harness-integration.md) | Нативный плагин | `dsh plugin --profile PROFILE add <bundle>` | Используйте сборку `dist/hosts/deepseek-harness/bundle` из пакета; для PTC требуется явный вызов обёртки |
| — | [DevEco Code](../../docs/deveco-integration.md) | Замена результата | `tokenjuice install deveco` | Бета-версия нативного плагина Bash; приёмочные испытания на выпущенной версии хоста ещё не проведены |
| <img width="48" height="48" src="../../docs/logos/devin.png" alt="Devin for Terminal" /> | [Devin for Terminal](../../docs/devin-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install devin` | `.devin/hooks.v1.json` |
| <img width="48" height="48" src="../../docs/logos/docker-agent.png" alt="Docker Agent" /> | [Docker Agent](../../docs/docker-agent-integration.md) | Инструкции | `tokenjuice install docker-agent` | `.docker-agent/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/dot-agents.png" alt="dot-agents" /> | [dot-agents](../../docs/dot-agents-integration.md) | Инструкции | `tokenjuice install dot-agents` | `~/.agents/rules/global/rules.mdc`; после установки или удаления выполните `dot-agents sync` |
| <img width="48" height="48" src="../../docs/logos/doubao-work.png" alt="Doubao Work" /> | [Doubao Work](../../docs/doubao-work-integration.md) | Ручной импорт навыка | Импортируйте [навык для Doubao Work](../../packaging/skills/doubao-work/tokenjuice/SKILL.md) из пакета | Импорт файла или папки в личное пространство; нативное выполнение не проверено |
| <img width="48" height="48" src="../../docs/logos/droid.png" alt="Droid (Factory CLI)" /> | [Droid (Factory CLI)](../../docs/droid-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install droid` | `~/.factory/hooks.json` или настройки прежнего формата |
| — | [Empryo / SoulForge](../../docs/empryo-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install empryo` (псевдоним `soulforge`) | Хук проекта в `.soulforge/config.json`. См. [ограничения на вывод](../../docs/empryo-integration.md#native-acceptance-and-limits). |
| <img width="48" height="48" src="../../docs/logos/eca.png" alt="ECA" /> | [ECA](../../docs/eca-integration.md) | Инструкции | `tokenjuice install eca` | `.eca/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/elyra.png" alt="Elyra" /> | [Elyra](../../docs/elyra-integration.md) | Инструкции | `tokenjuice install elyra` | `.elyra/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/fastmcp.png" alt="FastMCP" /> | [FastMCP](../../docs/framework-integrations.md#fastmcp) | Промежуточный обработчик на Python | `pip install 'tokenjuice-integrations[fastmcp]'` | Добавьте `TokenjuiceMiddleware` на сервер или прокси; обрабатывается только проходящий через него трафик MCP |
| <img width="48" height="48" src="../../docs/logos/firebase-studio.png" alt="Firebase Studio" /> | [Firebase Studio](../../docs/firebase-studio-integration.md) | Инструкции | `tokenjuice install firebase-studio` | `.idx/airules.md` |
| <img width="48" height="48" src="../../docs/logos/forgecode.png" alt="ForgeCode" /> | [ForgeCode](../../docs/forgecode-integration.md) | Инструкции | `tokenjuice install forgecode` | `AGENTS.md` |
| — | [fx](../../docs/fx-integration.md) | Инструкции | `tokenjuice install fx` | `AGENTS.md` в проекте; для другого рабочего пространства задайте `FX_PROJECT_DIR` |
| <img width="48" height="48" src="../../docs/logos/gemini-cli.png" alt="Gemini CLI" /> | [Gemini CLI](../../docs/gemini-cli-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install gemini-cli` | `~/.gemini/settings.json`; обёртка команд через `BeforeTool` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot CLI" /> | [GitHub Copilot CLI](../../docs/copilot-cli-integration.md) | Замена результата | `tokenjuice install copilot-cli` | Пользовательский хук в `$COPILOT_HOME/hooks/tokenjuice-cli.json` для результатов успешно выполненных команд Bash |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot coding agent" /> | [GitHub Copilot coding agent](../../docs/copilot-agent-integration.md) | Замена результата | `tokenjuice install copilot-agent` | `.github/hooks/tokenjuice-agent.json` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot SDK" /> | [GitHub Copilot SDK](../../docs/framework-integrations.md#github-copilot-sdk) | Хук SDK для обработки результатов | `createCopilotSdkHooks()` из `tokenjuice/copilot-sdk` | Объедините с хуками `onPostToolUse` приложения; только для результатов успешно выполненных команд Bash |
| <img width="48" height="48" src="../../docs/logos/gitlab-duo.png" alt="GitLab Duo Agent Platform" /> | [GitLab Duo Agent Platform](../../docs/gitlab-duo-integration.md) | Инструкции | `tokenjuice install gitlab-duo` | `.gitlab/duo/chat-rules.md` |
| <img width="48" height="48" src="../../docs/logos/antigravity.png" alt="Google Antigravity" /> | [Google Antigravity](../../docs/antigravity-integration.md) | Инструкции | `tokenjuice install antigravity` | `.agents/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/goose.png" alt="Goose" /> | [Goose](../../docs/goose-integration.md) | Инструкции | `tokenjuice install goose` | `.goosehints` |
| <img width="48" height="48" src="../../docs/logos/gptme.png" alt="gptme" /> | [gptme](../../docs/gptme-integration.md) | Инструкции | `tokenjuice install gptme` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/greptile.png" alt="Greptile" /> | [Greptile](../../docs/greptile-integration.md) | Инструкции | `tokenjuice install greptile` | `.greptile/rules.md` |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Bot" /> | [Grok Bot](../../docs/grok-bot-integration.md) | Экспериментальные инструкции | `tokenjuice install grok-bot` | Экспериментальное локальное правило; [настройка облачного навыка](../../docs/grok-bot-integration.md) |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Build" /> | [Grok Build](../../docs/grok-build-integration.md) | Инструкции | `tokenjuice install grok-build` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/hermes.png" alt="Hermes" /> | [Hermes](../../docs/framework-integrations.md#hermes) | Нативный плагин | Скопируйте сборку из пакета, затем выполните `hermes plugins enable tokenjuice` | Штатный каталог пользовательских плагинов; `transform_terminal_output` |
| <img width="48" height="48" src="../../docs/logos/bob.png" alt="IBM Bob Shell" /> | [IBM Bob Shell](../../docs/bob-integration.md) | Инструкции | `tokenjuice install bob` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jean2.png" alt="Jean2" /> | [Jean2](../../docs/jean2-integration.md) | Инструкции | `tokenjuice install jean2` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jetbrains-ai.png" alt="JetBrains AI Assistant" /> | [JetBrains AI Assistant](../../docs/jetbrains-ai-integration.md) | Инструкции | `tokenjuice install jetbrains-ai` | `.aiassistant/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/jules.png" alt="Jules" /> | [Jules](../../docs/jules-integration.md) | Инструкции | `tokenjuice install jules` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/junie.png" alt="Junie" /> | [Junie](../../docs/junie-integration.md) | Инструкции | `tokenjuice install junie` | `.junie/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/kilo.png" alt="Kilo Code" /> | [Kilo Code](../../docs/kilo-integration.md) | Инструкции | `tokenjuice install kilo` | `kilo.jsonc` или `.kilo/kilo.jsonc` + `.kilo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/kimi-code-cli.png" alt="Kimi Code CLI" /> | [Kimi Code CLI](../../docs/kimi-integration.md) | Явный вызов обёртки | `tokenjuice wrap -- <command>` | [Поддержка автоматического хука прекращена](../../docs/kimi-integration.md) |
| <img width="48" height="48" src="../../docs/logos/kiro.png" alt="Kiro" /> | [Kiro](../../docs/kiro-integration.md) | Инструкции | `tokenjuice install kiro` | `.kiro/steering/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/knowns.png" alt="Knowns" /> | [Knowns](../../docs/knowns-integration.md) | Инструкции | `tokenjuice install knowns` | `KNOWNS.md` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="LangChain" /> | [LangChain](../../docs/framework-integrations.md#langchain) | Промежуточный обработчик на Python | `pip install 'tokenjuice-integrations[langchain]'` | Добавьте `TokenjuiceMiddleware`, явно указав декодер результатов команд оболочки |
| — | [LeanCTL](../../docs/leanctl-integration.md) | Инструкции | `tokenjuice install leanctl` | `.leanctl/instructions.md` |
| <img width="48" height="48" src="../../docs/logos/localcode.png" alt="LocalCode" /> | [LocalCode](../../docs/localcode-integration.md) | Инструмент по запросу (бета) | `tokenjuice install localcode` | `~/.localcode/plugins/tokenjuice/` |
| <img width="48" height="48" src="../../docs/logos/mastra.png" alt="Mastra" /> | [Mastra](../../docs/framework-integrations.md#mastra) | Обработчик вывода | `createMastraProcessor()` из `tokenjuice/mastra` | Добавьте в `outputProcessors` вместе с функциями обратного вызова приложения для декодирования и замены |
| <img width="48" height="48" src="../../docs/logos/mcp-agent.png" alt="mcp-agent" /> | [mcp-agent](../../docs/mcp-agent-integration.md) | Инструкции | `tokenjuice install mcp-agent` | `.mcp-agent/agents/tokenjuice.md` |
| — | [miniQ](../../docs/miniq-integration.md) | Навык с инструкциями | `tokenjuice install miniq` | `.miniq/skills` в проекте; обнаружение и выполнение в реальной среде не проверены |
| <img width="48" height="48" src="../../docs/logos/mini-swe-agent.png" alt="mini-SWE-agent" /> | [mini-SWE-agent](../../docs/mini-swe-agent-integration.md) | Инструкции | `tokenjuice install mini-swe-agent` | `.mini-swe-agent/tokenjuice.yaml` |
| — | [MiniMax Code](../../docs/minimax-code-integration.md) | Нативный плагин / обёртка перед вызовом инструмента | Скопируйте плагин из пакета в активный локальный каталог, затем выполните `mcode plugin enable tokenjuice@local` | Bash на переднем плане; нативная загрузка и передача результата модели не проверены |
| — | [MiMo Code](../../docs/mimo-code-integration.md) | Замена результата (бета) | `tokenjuice install mimo-code` | `tool.execute.after` сокращает вывод успешно выполненных команд Bash и сохраняет код завершения |
| <img width="48" height="48" src="../../docs/logos/mistral-vibe.png" alt="Mistral Vibe" /> | [Mistral Vibe](../../docs/mistral-vibe-integration.md) | Инструкции | `tokenjuice install mistral-vibe` | `AGENTS.md` |
| — | [Muse Code](../../docs/muse-code-integration.md) | Инструкции | `tokenjuice install muse-code` | Навык проекта в `.agents/skills/tokenjuice/SKILL.md`; проверка штатного механизма обнаружения ещё не проведена |
| <img width="48" height="48" src="../../docs/logos/mux-xum.png" alt="Mux / Xum" /> | [Mux / Xum](../../docs/mux-integration.md) | Явный вызов обёртки | `tokenjuice wrap -- <command>` | [Поддержка автоматического хука прекращена](../../docs/mux-integration.md) |
| — | [nanobot](../../docs/nanobot-integration.md) | Инструкции | `tokenjuice install nanobot` | `<workspace>/skills/tokenjuice/SKILL.md`; для нестандартных рабочих пространств задайте `NANOBOT_WORKSPACE` |
| — | [NovaKit CLI](../../docs/novakit-integration.md) | Инструкции | `tokenjuice install novakit` | `NOVAKIT.md` |
| — | [Snow CLI](../../docs/snow-cli-integration.md) | Замена результата (бета) | `tokenjuice install snow-cli` | `afterToolCall` сокращает stdout успешно выполненных команд терминала и оставляет stderr без изменений |
| — | [Paimon](../../docs/paimon-integration.md) | Навык с инструкциями | `tokenjuice install paimon` | Нативные пользовательские навыки; приёмочные испытания в реальной среде ещё не проведены |
| — | [Mister Morph](../../docs/mister-morph-integration.md) | Навык с инструкциями | `tokenjuice install mister-morph` | Нативные пользовательские навыки; приёмочные испытания в реальной среде ещё не проведены |
| — | [Shelley](../../docs/shelley-integration.md) | Навык с инструкциями | `tokenjuice install shelley` | Нативные пользовательские навыки; приёмочные испытания в реальной среде ещё не проведены |
| <img width="48" height="48" src="../../docs/logos/ona.png" alt="Ona Agent" /> | [Ona Agent](../../docs/ona-integration.md) | Инструкции | `tokenjuice install ona` | `.ona/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/open-interpreter.png" alt="Open Interpreter" /> | [Open Interpreter](../../docs/open-interpreter-integration.md) | Инструкции | `tokenjuice install open-interpreter` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/openwebui.png" alt="Open WebUI" /> | [Open WebUI](../../docs/openwebui-integration.md) | Ручной импорт инструмента (бета) | `tokenjuice install openwebui` | `.openwebui/tools/tokenjuice_compact.py`; затем импортируйте файл в разделе Workspace Tools |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="OpenClaw" /> | [OpenClaw](https://docs.openclaw.ai/tools/tokenjuice) | Внешний плагин | `openclaw plugins install @openclaw/tokenjuice` | `~/.openclaw/openclaw.json`; включите плагин и перезапустите Gateway (см. ниже) |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V1" /> | [OpenCode V1](../../docs/spec.md#install-doctor-and-uninstall) | Замена результата | `tokenjuice install opencode` | `~/.config/opencode/plugins/tokenjuice.js` |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V2" /> | [OpenCode V2](../../docs/opencode-v2-integration.md) | Замена результата | `tokenjuice install opencode-v2` | Сокращает результаты вызовов `shell` на переднем плане. Установите плагин V2 на машине, где работает сервер. |
| — | [oh-my-pi (omp)](../../docs/omp-integration.md) | Нативное расширение пакета | `omp plugin install tokenjuice` | Через расширение пакета OMP сокращает результаты успешно выполненных на переднем плане команд Bash |
| — | [OpenHanako / HanaAgent](../../docs/openhanako-integration.md) | Нативный плагин для обработки результатов | Скопируйте `dist/hosts/openhanako/bundle/` в каталог плагинов Hana | Проверено в app-core под Linux для результатов завершённых вызовов `exec_command`. Сеансы в настольном приложении и сеансы PTY пока не проверены. |
| <img width="48" height="48" src="../../docs/logos/openhands.png" alt="OpenHands" /> | [OpenHands](../../docs/openhands-integration.md) | Явный вызов обёртки | `tokenjuice wrap -- <command>` | Ручной вызов обёртки; [удаление устаревших хуков](../../docs/openhands-integration.md) |
| — | [OmO](../../docs/omo-integration.md) | Замена результата | `tokenjuice install omo` | Автономная версия OmO обрабатывает результаты вызовов Bash верхнего уровня. Точное содержимое прочитанных файлов, исходный вывод в режиме без сокращения и результаты неудачных команд остаются без изменений |
| <img width="48" height="48" src="../../docs/logos/pi.png" alt="pi" /> | [pi](../../docs/spec.md#install-doctor-and-uninstall) | Замена результата | `tokenjuice install pi` | `~/.pi/agent/extensions/tokenjuice.js` |
| — | [pi-go](../../docs/pi-go-integration.md) | Инструкции | `tokenjuice install pi-go` | `.pi/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/plandex.png" alt="Plandex" /> | [Plandex](../../docs/plandex-integration.md) | Инструкции | `tokenjuice install plandex` | `PLANDEX.tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/qclaw.png" alt="QClaw" /> | [QClaw](../../docs/qclaw-migration.md) | Только миграция | Следуйте руководству по переходу на WorkBuddy | Установщика хуков для QClaw нет; работу WorkBuddy нужно проверить отдельно |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder (guidance)" /> | [Qoder (guidance)](../../docs/qoder-integration.md) | Инструкции | `tokenjuice install qoder` | `AGENTS.md`; для хука замены результата используйте `qoder-cli` |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder CLI" /> | [Qoder CLI](../../docs/qoder-integration.md) | Замена результата | `tokenjuice install qoder-cli` | Нативный `PostToolUse`; не связан с инструкциями для Qoder, указанными ниже |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="QoderWork skills" /> | [QoderWork skills](../../docs/qoderwork-integration.md) | Инструкции | `tokenjuice install qoderwork` | Навык с инструкциями в `~/.qoderwork/skills/tokenjuice/SKILL.md` |
| — | [QwenPaw](../../docs/qwenpaw-integration.md) | Инструкции в навыке рабочего пространства | Импортируйте [навык из пакета](../../packaging/skills/qwenpaw/tokenjuice/SKILL.md) с параметром `--agent-id` в QwenPaw | Рабочее пространство нужно выбрать явно; нативный импорт и выполнение команд не проверены |
| <img width="48" height="48" src="../../docs/logos/qodo.png" alt="Qodo Code Review" /> | [Qodo Code Review](../../docs/qodo-integration.md) | Инструкции | `tokenjuice install qodo` | `.pr_agent.toml` |
| <img width="48" height="48" src="../../docs/logos/qwen-code.png" alt="Qwen Code" /> | [Qwen Code](../../docs/qwen-code-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install qwen-code` | `.qwen/settings.json` |
| <img width="48" height="48" src="../../docs/logos/qwenwork.png" alt="QwenWork" /> | [QwenWork](../../docs/qwenwork-integration.md) | Инструкции | `tokenjuice install qwenwork` | Навык с инструкциями в `~/.qwenwork/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/replit.png" alt="Replit Agent" /> | [Replit Agent](../../docs/replit-integration.md) | Инструкции | `tokenjuice install replit` | `replit.md` |
| <img width="48" height="48" src="../../docs/logos/roo.png" alt="Roo Code" /> | [Roo Code](../../docs/roo-integration.md) | Инструкции | `tokenjuice install roo` | `.roo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/rovo.png" alt="Rovo Dev CLI" /> | [Rovo Dev CLI](../../docs/rovo-integration.md) | Инструкции | `tokenjuice install rovo` | `AGENTS.md` |
| — | [Ruler](../../docs/ruler-integration.md) | Инструкции | `tokenjuice install ruler` | `.ruler/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/stagewise.png" alt="Stagewise" /> | [Stagewise](../../docs/stagewise-integration.md) | Инструкции | `tokenjuice install stagewise` | `.stagewise/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/swe-agent.png" alt="SWE-agent" /> | [SWE-agent](../../docs/swe-agent-integration.md) | Инструкции | `tokenjuice install swe-agent` | `.swe-agent/tokenjuice.yaml` |
| <img width="48" height="48" src="../../docs/logos/t3-code.png" alt="T3 Code" /> | [T3 Code](../../docs/t3-code-integration.md) | Интеграция с провайдером | Настройте выбранного провайдера: Codex, Claude Code или OpenCode | Установите на машине, где выполняются инструменты; отдельного установщика для T3 нет |
| <img width="48" height="48" src="../../docs/logos/tabby.png" alt="Tabby" /> | [Tabby](../../docs/tabby-integration.md) | Инструкции | `tokenjuice install tabby` | `~/.tabby/config.toml` |
| <img width="48" height="48" src="../../docs/logos/tabnine.png" alt="Tabnine CLI" /> | [Tabnine CLI](../../docs/tabnine-integration.md) | Инструкции | `tokenjuice install tabnine` | `TABNINE.md` |
| <img width="48" height="48" src="../../docs/logos/trae.png" alt="Trae" /> | [Trae](../../docs/trae-integration.md) | Инструкции | `tokenjuice install trae` | `.trae/rules/project_rules.md` |
| — | [Tuanjie Codely CLI](../../docs/codely-cli-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install codely-cli` | `~/.codely-cli/settings.json`; бета, в режиме однократного запуска действуют ограничения политик. Передача результата модели и работа в настольном приложении Cowork не проверены |
| <img width="48" height="48" src="../../docs/logos/uipath.png" alt="UiPath for Coding Agents" /> | [UiPath for Coding Agents](../../docs/uipath-integration.md) | Инструкции | `tokenjuice install uipath` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="VS Code Copilot Chat (Local)" /> | [VS Code Copilot Chat (Local)](../../docs/vscode-copilot-integration.md) | Обёртка перед вызовом инструмента | `tokenjuice install vscode-copilot` | `~/.copilot/hooks/tokenjuice-vscode.json` |
| <img width="48" height="48" src="../../docs/logos/warp.png" alt="Warp" /> | [Warp](../../docs/warp-integration.md) | Инструкции | `tokenjuice install warp` | `AGENTS.md` / `WARP.md` |
| <img width="48" height="48" src="../../docs/logos/windsurf.png" alt="Windsurf" /> | [Windsurf](../../docs/windsurf-integration.md) | Инструкции | `tokenjuice install windsurf` | `.windsurf/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/workbuddy.png" alt="WorkBuddy" /> | [WorkBuddy](../../docs/workbuddy-integration.md) | Ручной импорт навыка | Импортируйте [навык для WorkBuddy](../../packaging/skills/workbuddy/tokenjuice/SKILL.md) из пакета | Импорт и выполнение в настольном приложении не проверены; интеграция не связана с CodeBuddy CLI |
| <img width="48" height="48" src="../../docs/logos/zed.png" alt="Zed" /> | [Zed](../../docs/zed-integration.md) | Инструкции | `tokenjuice install zed` | `.rules` |
| <img width="48" height="48" src="../../docs/logos/zencoder.png" alt="Zencoder" /> | [Zencoder](../../docs/zencoder-integration.md) | Инструкции | `tokenjuice install zencoder` | `.zencoder/rules/tokenjuice.md` |

Логотипы хранятся локально в виде плиток с внутренними отступами для светлой и тёмной тем. Прочерк означает, что нет подтверждённого логотипа проекта. См. [источники логотипов и требования к ним](../../docs/logos/README.md).

### Примечания по установке

Например, Claude Code оборачивает команды перед вызовом инструмента:

```bash
tokenjuice install claude-code
tokenjuice doctor claude-code
```

В зависимости от требований в руководстве перезапустите хост или начните новый сеанс.
Успешная проверка doctor подтверждает корректность управляемой конфигурации. Она не доказывает, что хост загрузил конфигурацию или передал сокращённый вывод.
Чтобы удалить настройки интеграции, которыми управляет tokenjuice, выполните `tokenjuice uninstall claude-code`.

OpenClaw использует внешний плагин `@openclaw/tokenjuice`:

```bash
openclaw plugins install @openclaw/tokenjuice
openclaw config set plugins.entries.tokenjuice.enabled true
openclaw gateway restart
```

Подберите плагин под свою версию OpenClaw. Сведения о совместимости с хостом см. в [руководстве по OpenClaw](https://docs.openclaw.ai/tools/tokenjuice).

Адаптер OpenClaw сокращает результаты команд оболочки, но не результаты выполнения JavaScript в Code Mode.
Входные данные Code Mode с полем `code` передаются без изменений, даже если OpenClaw
также передаёт этот JavaScript-код под псевдонимом `command`. Для настоящих команд оболочки в поле `command`
по-прежнему действуют обычные правила сокращения и защиты вывода команд просмотра.

## Команды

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

`reduce` сокращает готовый текст. `wrap` запускает команду и сокращает полученный вывод.
`reduce-json` реализует машинный протокол для адаптеров.
Параметры, JSON-конверты, правила и порядок хранения данных описаны в [спецификации](../../docs/spec.md).

## Вывод и хранение данных

Интеграции с хостами сохраняют точное содержимое прочитанных файлов, а к остальному выводу применяют задокументированные правила сокращения, если он соответствует их условиям.
Используйте `--keep-failures`, чтобы для команд, завершившихся с ошибкой, сохранить stdout, stderr и код завершения в пределах лимита захвата.
Автоматические обёртки включают этот параметр перед вызовом инструмента.

`--raw` и его псевдоним `--full` отключают сокращение вывода. Лимит захвата по-прежнему действует и по умолчанию равен `4mb`.
Чтобы захватить больше данных, увеличьте значение `--max-capture-bytes`.

По умолчанию исходные данные не сохраняются в виде артефактов. Чтобы включить сохранение, укажите `--store`.
Исключение составляет расширение Pi: при каждом преобразовании оно сохраняет исходные байты, которые можно получить командой `tokenjuice cat <artifact-id>`.
Чтобы выбрать каталог для артефактов, задайте `TOKENJUICE_ARTIFACT_DIR`.

Для статистики используются сегменты метаданных ограниченного размера. Команда `tokenjuice stats --limit 1000` сообщает о неполном охвате данных и возвращает курсор для следующей страницы.
Задайте `TOKENJUICE_STATS=off` или передайте `--no-stats`, чтобы отключить запись метаданных и телеметрии для отладки хуков.

Сначала загружаются встроенные правила, затем правила из `~/.config/tokenjuice/rules` и `.tokenjuice/rules`.
Правила из последующих источников заменяют ранее загруженные правила с тем же идентификатором. Изучите [встроенные проверки для Lean, TLA+ и инструментов разработки](../../docs/rules.md#built-in-checks-and-proof-tools)
или [напишите собственное правило](../../docs/rules.md#shape).

## Документация

- [Указатель документации](../../docs/README.md) — все руководства по интеграции и справочные страницы
- [Каталог сред запуска агентов и фреймворков](#каталог-сред-запуска-агентов-и-фреймворков) — способы настройки и расположение файлов конфигурации
- [Поддержка и проверка](../../docs/adapter-support-matrix.md) — подтверждённые результаты и границы приёмочных испытаний
- [Спецификация](../../docs/spec.md) — CLI, протокол адаптеров, сокращение вывода и хранение данных
- [Участие в проекте](../../CONTRIBUTING.md) — разработка и проверка изменений
- [Безопасность](../../SECURITY.md) — как конфиденциально сообщить об уязвимости

💙 Автор: [Vincent Koc](https://github.com/vincentkoc).
