<img src="../../docs/tokenjuice.jpg" alt="tokenjuice-Banner"/>

# tokenjuice 🧃

Kompakte Ausgaben für Agenten-Workflows mit vielen Terminalbefehlen.

[![npm](https://img.shields.io/npm/v/tokenjuice)](https://www.npmjs.com/package/tokenjuice)
[![Kontinuierliche Integration](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml)
[![MIT-Lizenz](https://img.shields.io/github/license/vincentkoc/tokenjuice)](https://github.com/vincentkoc/tokenjuice/blob/main/LICENSE)
[![Unterstützen](https://img.shields.io/badge/Sponsor-30363D?logo=githubsponsors&logoColor=EA4AAA)](https://github.com/sponsors/vincentkoc)

[English](https://github.com/vincentkoc/tokenjuice/blob/main/README.md) · [简体中文](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.zh-CN.md) · [日本語](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ja.md) · [한국어](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ko.md) · [Español](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.es.md) · [Français](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.fr.md) · **Deutsch** · [Русский](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ru.md)

tokenjuice führt Befehle aus, die viel Text erzeugen, und liefert deinem Agenten eine kürzere, deterministische Ausgabe.
JSON-Regeln fassen Auflistungen, Testergebnisse, Build-Logs und andere Terminalausgaben zusammen.
Die CLI und die Host-Integrationen nutzen denselben Kern.

## Installation

Voraussetzung: **Node.js 22 oder neuer**.

```bash
npm install -g tokenjuice
tokenjuice --version
tokenjuice wrap -- git status
```

Andere Paketmanager:

```bash
pnpm add -g tokenjuice
yarn global add tokenjuice
```

Mit Homebrew:

```bash
brew tap vincentkoc/tap
brew install tokenjuice
```

Informationen zu Release-Artefakten und Linux-Paketen findest du unter [Distribution](../../docs/distribution.md).

## Host-Integrationen

Der folgende Katalog umfasst Agentenumgebungen für CLI und Editoren, Desktop-Clients, Anweisungsformate und Framework-Adapter.
Jeder Name führt zur jeweiligen Einrichtungsanleitung. **Wrapper vor dem Tool-Aufruf** schreiben Befehle vor der Ausführung um. Beim **Ersetzen des Ergebnisses** wird die erfasste Ausgabe gekürzt. **Anweisungen** fordern den Agenten auf, `tokenjuice wrap` aufzurufen. Das geschieht nicht automatisch.
Manuelle Importe, eingestellte Hooks und experimentelle Integrationswege sind gesondert gekennzeichnet.

Die [Supportmatrix](../../docs/adapter-support-matrix.md) zeigt getestete Versionen und bekannte Lücken. Die [Prüfübersicht](../../docs/verification-inventory.md) listet alle Installationsziele und Aliasse auf.
Ein erfolgreicher Doctor-Check bestätigt die verwaltete Konfiguration, aber nicht, dass der Host sie lädt oder das Modell die Ausgabe erhält.

### Katalog der Agentenumgebungen und Frameworks

| Logo | Agentenumgebung / Client / Framework | Integration | Einrichtung | Konfiguration / Einschränkungen |
| --- | --- | --- | --- | --- |
| <img width="48" height="48" src="../../docs/logos/adal.png" alt="AdaL CLI" /> | [AdaL CLI](../../docs/adal-integration.md) | Anweisungen | `tokenjuice install adal` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/aether.png" alt="Aether" /> | [Aether](../../docs/aether-integration.md) | Anweisungen | `tokenjuice install aether` | `.aether/tokenjuice.md` / `.aether/settings.json` |
| <img width="48" height="48" src="../../docs/logos/agent-layer.png" alt="Agent Layer" /> | [Agent Layer](../../docs/agent-layer-integration.md) | Anweisungen | `tokenjuice install agent-layer` | `.agent-layer/instructions/tokenjuice.md`; nach Installation oder Deinstallation `al sync` ausführen |
| — | [AgentInit](../../docs/agentinit-integration.md) | Anweisungen | `tokenjuice install agentinit` | `AGENTS.md`; nach Installation oder Deinstallation `agentinit sync` ausführen |
| <img width="48" height="48" src="../../docs/logos/agentlink.png" alt="Agentlink" /> | [Agentlink](../../docs/agentlink-integration.md) | Anweisungen | `tokenjuice install agentlink` | `AGENTS.md`; nach Installation oder Deinstallation `agentlink sync` ausführen |
| <img width="48" height="48" src="../../docs/logos/agentloom.png" alt="Agentloom" /> | [Agentloom](../../docs/agentloom-integration.md) | Anweisungen | `tokenjuice install agentloom` | `.agents/rules/tokenjuice-agentloom.md`; nach Installation oder Deinstallation `agentloom sync` ausführen |
| <img width="48" height="48" src="../../docs/logos/agents-cli.png" alt="agents-cli" /> | [agents-cli](../../docs/agents-cli-integration.md) | Anweisungen | `tokenjuice install agents-cli` | `~/.agents/memory/AGENTS.md`; nach Installation oder Deinstallation `agents sync` ausführen |
| <img width="48" height="48" src="../../docs/logos/agentsge.png" alt="agents.ge" /> | [agents.ge](../../docs/agentsge-integration.md) | Anweisungen | `tokenjuice install agentsge` | `.agents/rules/tokenjuice-agentsge.md` |
| <img width="48" height="48" src="../../docs/logos/agents-md.png" alt="AGENTS.md" /> | [AGENTS.md](../../docs/agents-md-integration.md) | Anweisungen | `tokenjuice install agents-md` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/agentsmesh.png" alt="AgentsMesh" /> | [AgentsMesh](../../docs/agentsmesh-integration.md) | Anweisungen | `tokenjuice install agentsmesh` | `.agentsmesh/rules/tokenjuice.md`; nach Installation oder Deinstallation `agentsmesh generate` ausführen |
| — | [AI Memory Protocol](../../docs/ai-memory-protocol-integration.md) | Anweisungen | `tokenjuice install ai-memory-protocol` | `.memories/memory/preferences.rst` |
| — | [ZCode](../../docs/zcode-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install zcode` | Benutzerkonfiguration `~/.zcode/cli/config.json`; Test-Fixture für den nativen Agenten |
| <img width="48" height="48" src="../../docs/logos/aictl.png" alt="aictl" /> | [aictl](../../docs/aictl-integration.md) | Anweisungen | `tokenjuice install aictl` | `AICTL.md` |
| <img width="48" height="48" src="../../docs/logos/aider.png" alt="Aider" /> | [Aider](../../docs/aider-integration.md) | Anweisungen | `tokenjuice install aider` | `CONVENTIONS.tokenjuice.md` |
| — | [Alma](../../docs/alma-integration.md) | Natives Plugin für die Verarbeitung vor dem Tool-Aufruf | `dist/hosts/alma/bundle/` in das Plugin-Verzeichnis von Alma kopieren | Bindet Bash-Befehle im Vordergrund in einen Wrapper ein. Alma verwaltet die Berechtigungen. Mit Alma Server unter Linux getestet. |
| <img width="48" height="48" src="../../docs/logos/amazon-q.png" alt="Amazon Q Developer CLI / Kiro compatibility" /> | [Amazon Q Developer CLI / Kiro compatibility](../../docs/amazon-q-integration.md) | Anweisungen | `tokenjuice install amazon-q` | `.amazonq/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/amp.png" alt="Amp" /> | [Amp](../../docs/amp-integration.md) | Anweisungen | `tokenjuice install amp` | `AGENTS.md` / `AGENT.md` / `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/ante.png" alt="Antigma Ante" /> | [Antigma Ante](../../docs/ante-integration.md) | Anweisungen | `tokenjuice install ante` | `AGENTS.md` oder `CLAUDE.md` im Projekt |
| <img width="48" height="48" src="../../docs/logos/anywhere-agents.png" alt="anywhere-agents" /> | [anywhere-agents](../../docs/anywhere-agents-integration.md) | Anweisungen | `tokenjuice install anywhere-agents` | `AGENTS.local.md`; nach Installation oder Deinstallation `anywhere-agents` ausführen |
| — | [AtomCode](../../docs/atomcode-integration.md) | Skill mit Anweisungen | `tokenjuice install atomcode` | `.atomcode/skills/tokenjuice/SKILL.md` im Projekt |
| <img width="48" height="48" src="../../docs/logos/augment.png" alt="Augment" /> | [Augment](../../docs/augment-integration.md) | Anweisungen | `tokenjuice install augment` | `.augment/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/autoclaw.png" alt="AutoClaw" /> | [AutoClaw](../../docs/autoclaw-integration.md) | Manuelle Skill-Einrichtung | Einen eigenen Skill anhand des [Workflows](../../packaging/skills/autoclaw/tokenjuice-instructions.md) erstellen | Den Skill in einer neuen Unterhaltung auswählen; Ausführung nicht verifiziert |
| <img width="48" height="48" src="../../docs/logos/avante.png" alt="Avante.nvim" /> | [Avante.nvim](../../docs/avante-integration.md) | Anweisungen | `tokenjuice install avante` | `avante.md` |
| <img width="48" height="48" src="../../docs/logos/baz.png" alt="Baz" /> | [Baz](../../docs/baz-integration.md) | Anweisungen | `tokenjuice install baz` | `.baz/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/bito.png" alt="Bito" /> | [Bito](../../docs/bito-integration.md) | Anweisungen | `tokenjuice install bito` | `.bito.yaml` / `.bito/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/blackbox.png" alt="Blackbox CLI" /> | [Blackbox CLI](../../docs/blackbox-integration.md) | Anweisungen | `tokenjuice install blackbox` | `.blackbox/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/blocks.png" alt="Blocks" /> | [Blocks](../../docs/blocks-integration.md) | Anweisungen | `tokenjuice install blocks` | `.agents/skills/tokenjuice-blocks/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/builder.png" alt="Builder" /> | [Builder](../../docs/builder-integration.md) | Anweisungen | `tokenjuice install builder` | `.builder/rules/tokenjuice.mdc` |
| <img width="48" height="48" src="../../docs/logos/charlie.png" alt="Charlie" /> | [Charlie](../../docs/charlie-integration.md) | Anweisungen | `tokenjuice install charlie` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/claude-code.png" alt="Claude Code" /> | [Claude Code](../../docs/spec.md#install-doctor-and-uninstall) | Wrapper vor dem Tool-Aufruf | `tokenjuice install claude-code` | `~/.claude/settings.json` |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="Clawdbot" /> | [Clawdbot](../../docs/clawdbot-integration.md) | Anweisungen | `tokenjuice install clawdbot` | `skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cline.png" alt="Cline" /> | [Cline](../../docs/cline-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install cline` | `~/.cline/hooks/PreToolUse` bindet `run_commands` in vertrauenswürdigen Arbeitsbereichen in einen Wrapper ein |
| <img width="48" height="48" src="../../docs/logos/codeant.png" alt="CodeAnt" /> | [CodeAnt](../../docs/codeant-integration.md) | Anweisungen | `tokenjuice install codeant` | `.codeant/instructions.json` |
| <img width="48" height="48" src="../../docs/logos/codebuddy.png" alt="CodeBuddy" /> | [CodeBuddy](../../docs/codebuddy-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install codebuddy` | `~/.codebuddy/settings.json` |
| <img width="48" height="48" src="../../docs/logos/codebuff.png" alt="Codebuff" /> | [Codebuff](../../docs/codebuff-integration.md) | Anweisungen | `tokenjuice install codebuff` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/codegen.png" alt="Codegen" /> | [Codegen](../../docs/codegen-integration.md) | Anweisungen | `tokenjuice install codegen` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/coder-agents.png" alt="Coder Agents" /> | [Coder Agents](../../docs/coder-agents-integration.md) | Anweisungen | `tokenjuice install coder-agents` | `.agents/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/coderabbit.png" alt="CodeRabbit" /> | [CodeRabbit](../../docs/coderabbit-integration.md) | Anweisungen | `tokenjuice install coderabbit` | `.coderabbit.yaml` |
| <img width="48" height="48" src="../../docs/logos/codex-cli.png" alt="Codex CLI" /> | [Codex CLI](../../docs/codex-integration.md) | Expliziter Wrapper-Aufruf | `tokenjuice wrap -- <command>` | Wenn Codex keinen Exit-Status liefert, lässt der Hook die Ausgabe unverändert. Zum Kürzen den Wrapper explizit aufrufen. |
| <img width="48" height="48" src="../../docs/logos/command-code.png" alt="Command Code" /> | [Command Code](../../docs/command-code-integration.md) | Expliziter Wrapper-Aufruf | `tokenjuice wrap -- <command>` | Der Hook zum Hinzufügen von Kontext wurde eingestellt. Alte Einträge lassen sich weiterhin gezielt entfernen |
| — | [Community Grok CLI](../../docs/grok-cli-integration.md) | Expliziter Wrapper-Aufruf | `tokenjuice wrap -- <command>` | [Automatischer Hook eingestellt](../../docs/grok-cli-integration.md) |
| <img width="48" height="48" src="../../docs/logos/continue.png" alt="Continue" /> | [Continue](../../docs/continue-integration.md) | Anweisungen | `tokenjuice install continue` | `.continue/rules/tokenjuice.md` |
| — | [Craft Agents](../../docs/craft-agents-integration.md) | Skill mit Anweisungen | `tokenjuice install craft-agents <workspace-dir>` | `skills/tokenjuice/SKILL.md` im gewählten Arbeitsbereich; explizite Auswahl erforderlich |
| <img width="48" height="48" src="../../docs/logos/crush.png" alt="Crush" /> | [Crush](../../docs/crush-integration.md) | Anweisungen | `tokenjuice install crush` | `.crush/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cursor.png" alt="Cursor" /> | [Cursor](../../docs/cursor-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install cursor` | `~/.cursor/hooks.json` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="Deep Agents Code" /> | [Deep Agents Code](../../docs/deepagents-integration.md) | Anweisungen | `tokenjuice install deepagents` | `.deepagents/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/deepseek-harness.png" alt="DeepSeek Harness" /> | [DeepSeek Harness](../../docs/deepseek-harness-integration.md) | Natives Plugin | `dsh plugin --profile PROFILE add <bundle>` | Das mitgelieferte Bundle `dist/hosts/deepseek-harness/bundle` verwenden; bei PTC ist ein expliziter Wrapper-Aufruf erforderlich |
| — | [DevEco Code](../../docs/deveco-integration.md) | Ersetzen des Ergebnisses | `tokenjuice install deveco` | Betaversion des nativen Bash-Plugins; Abnahmetest mit der veröffentlichten Host-Version steht noch aus |
| <img width="48" height="48" src="../../docs/logos/devin.png" alt="Devin for Terminal" /> | [Devin for Terminal](../../docs/devin-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install devin` | `.devin/hooks.v1.json` |
| <img width="48" height="48" src="../../docs/logos/docker-agent.png" alt="Docker Agent" /> | [Docker Agent](../../docs/docker-agent-integration.md) | Anweisungen | `tokenjuice install docker-agent` | `.docker-agent/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/dot-agents.png" alt="dot-agents" /> | [dot-agents](../../docs/dot-agents-integration.md) | Anweisungen | `tokenjuice install dot-agents` | `~/.agents/rules/global/rules.mdc`; nach Installation oder Deinstallation `dot-agents sync` ausführen |
| <img width="48" height="48" src="../../docs/logos/doubao-work.png" alt="Doubao Work" /> | [Doubao Work](../../docs/doubao-work-integration.md) | Manueller Skill-Import | Den mitgelieferten [Skill für Doubao Work](../../packaging/skills/doubao-work/tokenjuice/SKILL.md) importieren | Persönlicher Datei- oder Ordnerimport; native Ausführung nicht verifiziert |
| <img width="48" height="48" src="../../docs/logos/droid.png" alt="Droid (Factory CLI)" /> | [Droid (Factory CLI)](../../docs/droid-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install droid` | `~/.factory/hooks.json` oder ältere Einstellungen |
| — | [Empryo / SoulForge](../../docs/empryo-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install empryo` (Alias `soulforge`) | Projekt-Hook in `.soulforge/config.json`. Die [Ausgabebeschränkungen](../../docs/empryo-integration.md#native-acceptance-and-limits) beachten. |
| <img width="48" height="48" src="../../docs/logos/eca.png" alt="ECA" /> | [ECA](../../docs/eca-integration.md) | Anweisungen | `tokenjuice install eca` | `.eca/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/elyra.png" alt="Elyra" /> | [Elyra](../../docs/elyra-integration.md) | Anweisungen | `tokenjuice install elyra` | `.elyra/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/fastmcp.png" alt="FastMCP" /> | [FastMCP](../../docs/framework-integrations.md#fastmcp) | Python-Middleware | `pip install 'tokenjuice-integrations[fastmcp]'` | `TokenjuiceMiddleware` zum Server oder Proxy hinzufügen; nur für darüber geleiteten MCP-Datenverkehr |
| <img width="48" height="48" src="../../docs/logos/firebase-studio.png" alt="Firebase Studio" /> | [Firebase Studio](../../docs/firebase-studio-integration.md) | Anweisungen | `tokenjuice install firebase-studio` | `.idx/airules.md` |
| <img width="48" height="48" src="../../docs/logos/forgecode.png" alt="ForgeCode" /> | [ForgeCode](../../docs/forgecode-integration.md) | Anweisungen | `tokenjuice install forgecode` | `AGENTS.md` |
| — | [fx](../../docs/fx-integration.md) | Anweisungen | `tokenjuice install fx` | `AGENTS.md` im Projekt; für einen anderen Arbeitsbereich `FX_PROJECT_DIR` setzen |
| <img width="48" height="48" src="../../docs/logos/gemini-cli.png" alt="Gemini CLI" /> | [Gemini CLI](../../docs/gemini-cli-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install gemini-cli` | `~/.gemini/settings.json`; Befehls-Wrapper über `BeforeTool` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot CLI" /> | [GitHub Copilot CLI](../../docs/copilot-cli-integration.md) | Ersetzen des Ergebnisses | `tokenjuice install copilot-cli` | Benutzer-Hook in `$COPILOT_HOME/hooks/tokenjuice-cli.json` für Ergebnisse erfolgreicher Bash-Befehle |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot coding agent" /> | [GitHub Copilot coding agent](../../docs/copilot-agent-integration.md) | Ersetzen des Ergebnisses | `tokenjuice install copilot-agent` | `.github/hooks/tokenjuice-agent.json` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot SDK" /> | [GitHub Copilot SDK](../../docs/framework-integrations.md#github-copilot-sdk) | SDK-Hook für Ergebnisse | `createCopilotSdkHooks()` aus `tokenjuice/copilot-sdk` | Mit den `onPostToolUse`-Hooks der Anwendung kombinieren; nur für Ergebnisse erfolgreicher Bash-Befehle |
| <img width="48" height="48" src="../../docs/logos/gitlab-duo.png" alt="GitLab Duo Agent Platform" /> | [GitLab Duo Agent Platform](../../docs/gitlab-duo-integration.md) | Anweisungen | `tokenjuice install gitlab-duo` | `.gitlab/duo/chat-rules.md` |
| <img width="48" height="48" src="../../docs/logos/antigravity.png" alt="Google Antigravity" /> | [Google Antigravity](../../docs/antigravity-integration.md) | Anweisungen | `tokenjuice install antigravity` | `.agents/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/goose.png" alt="Goose" /> | [Goose](../../docs/goose-integration.md) | Anweisungen | `tokenjuice install goose` | `.goosehints` |
| <img width="48" height="48" src="../../docs/logos/gptme.png" alt="gptme" /> | [gptme](../../docs/gptme-integration.md) | Anweisungen | `tokenjuice install gptme` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/greptile.png" alt="Greptile" /> | [Greptile](../../docs/greptile-integration.md) | Anweisungen | `tokenjuice install greptile` | `.greptile/rules.md` |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Bot" /> | [Grok Bot](../../docs/grok-bot-integration.md) | Experimentelle Anweisungen | `tokenjuice install grok-bot` | Experimentelle lokale Regel; [Workflow für den Cloud-Skill](../../docs/grok-bot-integration.md) |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Build" /> | [Grok Build](../../docs/grok-build-integration.md) | Anweisungen | `tokenjuice install grok-build` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/hermes.png" alt="Hermes" /> | [Hermes](../../docs/framework-integrations.md#hermes) | Natives Plugin | Das mitgelieferte Bundle kopieren, dann `hermes plugins enable tokenjuice` ausführen | Natives Verzeichnis für Benutzer-Plugins; `transform_terminal_output` |
| <img width="48" height="48" src="../../docs/logos/bob.png" alt="IBM Bob Shell" /> | [IBM Bob Shell](../../docs/bob-integration.md) | Anweisungen | `tokenjuice install bob` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jean2.png" alt="Jean2" /> | [Jean2](../../docs/jean2-integration.md) | Anweisungen | `tokenjuice install jean2` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jetbrains-ai.png" alt="JetBrains AI Assistant" /> | [JetBrains AI Assistant](../../docs/jetbrains-ai-integration.md) | Anweisungen | `tokenjuice install jetbrains-ai` | `.aiassistant/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/jules.png" alt="Jules" /> | [Jules](../../docs/jules-integration.md) | Anweisungen | `tokenjuice install jules` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/junie.png" alt="Junie" /> | [Junie](../../docs/junie-integration.md) | Anweisungen | `tokenjuice install junie` | `.junie/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/kilo.png" alt="Kilo Code" /> | [Kilo Code](../../docs/kilo-integration.md) | Anweisungen | `tokenjuice install kilo` | `kilo.jsonc` oder `.kilo/kilo.jsonc` + `.kilo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/kimi-code-cli.png" alt="Kimi Code CLI" /> | [Kimi Code CLI](../../docs/kimi-integration.md) | Expliziter Wrapper-Aufruf | `tokenjuice wrap -- <command>` | [Automatischer Hook eingestellt](../../docs/kimi-integration.md) |
| <img width="48" height="48" src="../../docs/logos/kiro.png" alt="Kiro" /> | [Kiro](../../docs/kiro-integration.md) | Anweisungen | `tokenjuice install kiro` | `.kiro/steering/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/knowns.png" alt="Knowns" /> | [Knowns](../../docs/knowns-integration.md) | Anweisungen | `tokenjuice install knowns` | `KNOWNS.md` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="LangChain" /> | [LangChain](../../docs/framework-integrations.md#langchain) | Python-Middleware | `pip install 'tokenjuice-integrations[langchain]'` | `TokenjuiceMiddleware` mit einem explizit angegebenen Decoder für Shell-Ergebnisse hinzufügen |
| — | [LeanCTL](../../docs/leanctl-integration.md) | Anweisungen | `tokenjuice install leanctl` | `.leanctl/instructions.md` |
| <img width="48" height="48" src="../../docs/logos/localcode.png" alt="LocalCode" /> | [LocalCode](../../docs/localcode-integration.md) | Tool auf Abruf (Beta) | `tokenjuice install localcode` | `~/.localcode/plugins/tokenjuice/` |
| <img width="48" height="48" src="../../docs/logos/mastra.png" alt="Mastra" /> | [Mastra](../../docs/framework-integrations.md#mastra) | Ausgabeprozessor | `createMastraProcessor()` aus `tokenjuice/mastra` | Mit den Callbacks der Anwendung zum Dekodieren und Ersetzen zu `outputProcessors` hinzufügen |
| <img width="48" height="48" src="../../docs/logos/mcp-agent.png" alt="mcp-agent" /> | [mcp-agent](../../docs/mcp-agent-integration.md) | Anweisungen | `tokenjuice install mcp-agent` | `.mcp-agent/agents/tokenjuice.md` |
| — | [miniQ](../../docs/miniq-integration.md) | Skill mit Anweisungen | `tokenjuice install miniq` | `.miniq/skills` im Projekt; Erkennung und Ausführung im laufenden Betrieb nicht verifiziert |
| <img width="48" height="48" src="../../docs/logos/mini-swe-agent.png" alt="mini-SWE-agent" /> | [mini-SWE-agent](../../docs/mini-swe-agent-integration.md) | Anweisungen | `tokenjuice install mini-swe-agent` | `.mini-swe-agent/tokenjuice.yaml` |
| — | [MiniMax Code](../../docs/minimax-code-integration.md) | Natives Plugin / Wrapper vor dem Tool-Aufruf | Das mitgelieferte Plugin in den aktiven lokalen Katalog kopieren, dann `mcode plugin enable tokenjuice@local` ausführen | Bash im Vordergrund; natives Laden und Übergabe an das Modell nicht verifiziert |
| — | [MiMo Code](../../docs/mimo-code-integration.md) | Ersetzen des Ergebnisses (Beta) | `tokenjuice install mimo-code` | `tool.execute.after` kürzt die Ausgabe erfolgreicher Bash-Befehle und behält den Exit-Status bei |
| <img width="48" height="48" src="../../docs/logos/mistral-vibe.png" alt="Mistral Vibe" /> | [Mistral Vibe](../../docs/mistral-vibe-integration.md) | Anweisungen | `tokenjuice install mistral-vibe` | `AGENTS.md` |
| — | [Muse Code](../../docs/muse-code-integration.md) | Anweisungen | `tokenjuice install muse-code` | Projekt-Skill unter `.agents/skills/tokenjuice/SKILL.md`; Überprüfung der nativen Erkennung steht noch aus |
| <img width="48" height="48" src="../../docs/logos/mux-xum.png" alt="Mux / Xum" /> | [Mux / Xum](../../docs/mux-integration.md) | Expliziter Wrapper-Aufruf | `tokenjuice wrap -- <command>` | [Automatischer Hook eingestellt](../../docs/mux-integration.md) |
| — | [nanobot](../../docs/nanobot-integration.md) | Anweisungen | `tokenjuice install nanobot` | `<workspace>/skills/tokenjuice/SKILL.md`; für eigene Arbeitsbereiche `NANOBOT_WORKSPACE` setzen |
| — | [NovaKit CLI](../../docs/novakit-integration.md) | Anweisungen | `tokenjuice install novakit` | `NOVAKIT.md` |
| — | [Snow CLI](../../docs/snow-cli-integration.md) | Ersetzen des Ergebnisses (Beta) | `tokenjuice install snow-cli` | `afterToolCall` kürzt stdout bei erfolgreichen Terminalbefehlen und lässt stderr unverändert |
| — | [Paimon](../../docs/paimon-integration.md) | Skill mit Anweisungen | `tokenjuice install paimon` | Native Benutzer-Skills; Abnahmetest im laufenden Betrieb steht noch aus |
| — | [Mister Morph](../../docs/mister-morph-integration.md) | Skill mit Anweisungen | `tokenjuice install mister-morph` | Native Benutzer-Skills; Abnahmetest im laufenden Betrieb steht noch aus |
| — | [Shelley](../../docs/shelley-integration.md) | Skill mit Anweisungen | `tokenjuice install shelley` | Native Benutzer-Skills; Abnahmetest im laufenden Betrieb steht noch aus |
| <img width="48" height="48" src="../../docs/logos/ona.png" alt="Ona Agent" /> | [Ona Agent](../../docs/ona-integration.md) | Anweisungen | `tokenjuice install ona` | `.ona/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/open-interpreter.png" alt="Open Interpreter" /> | [Open Interpreter](../../docs/open-interpreter-integration.md) | Anweisungen | `tokenjuice install open-interpreter` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/openwebui.png" alt="Open WebUI" /> | [Open WebUI](../../docs/openwebui-integration.md) | Manueller Tool-Import (Beta) | `tokenjuice install openwebui` | `.openwebui/tools/tokenjuice_compact.py`; anschließend in Workspace Tools importieren |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="OpenClaw" /> | [OpenClaw](https://docs.openclaw.ai/tools/tokenjuice) | Externes Plugin | `openclaw plugins install @openclaw/tokenjuice` | `~/.openclaw/openclaw.json`; Plugin aktivieren und Gateway neu starten (siehe unten) |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V1" /> | [OpenCode V1](../../docs/spec.md#install-doctor-and-uninstall) | Ersetzen des Ergebnisses | `tokenjuice install opencode` | `~/.config/opencode/plugins/tokenjuice.js` |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V2" /> | [OpenCode V2](../../docs/opencode-v2-integration.md) | Ersetzen des Ergebnisses | `tokenjuice install opencode-v2` | Kürzt die Ergebnisse von `shell`-Aufrufen im Vordergrund. Das V2-Plugin auf dem Rechner installieren, auf dem der Server läuft. |
| — | [oh-my-pi (omp)](../../docs/omp-integration.md) | Native Paketerweiterung | `omp plugin install tokenjuice` | Kürzt über die OMP-Paketerweiterung die Ergebnisse erfolgreicher Bash-Befehle im Vordergrund |
| — | [OpenHanako / HanaAgent](../../docs/openhanako-integration.md) | Natives Plugin zur Ergebnisverarbeitung | `dist/hosts/openhanako/bundle/` in das Plugin-Verzeichnis von Hana kopieren | Unter Linux mit app-core für Ergebnisse abgeschlossener `exec_command`-Aufrufe verifiziert. Desktop- und PTY-Sitzungen sind weiterhin nicht verifiziert. |
| <img width="48" height="48" src="../../docs/logos/openhands.png" alt="OpenHands" /> | [OpenHands](../../docs/openhands-integration.md) | Expliziter Wrapper-Aufruf | `tokenjuice wrap -- <command>` | Manueller Wrapper-Aufruf; [alte Hooks entfernen](../../docs/openhands-integration.md) |
| — | [OmO](../../docs/omo-integration.md) | Ersetzen des Ergebnisses | `tokenjuice install omo` | Die eigenständige OmO-Version verarbeitet Bash-Ergebnisse auf oberster Ebene und lässt exakte Lesezugriffe, Rohausgaben und Fehlerfälle unverändert |
| <img width="48" height="48" src="../../docs/logos/pi.png" alt="pi" /> | [pi](../../docs/spec.md#install-doctor-and-uninstall) | Ersetzen des Ergebnisses | `tokenjuice install pi` | `~/.pi/agent/extensions/tokenjuice.js` |
| — | [pi-go](../../docs/pi-go-integration.md) | Anweisungen | `tokenjuice install pi-go` | `.pi/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/plandex.png" alt="Plandex" /> | [Plandex](../../docs/plandex-integration.md) | Anweisungen | `tokenjuice install plandex` | `PLANDEX.tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/qclaw.png" alt="QClaw" /> | [QClaw](../../docs/qclaw-migration.md) | Nur Migration | Der Migrationsanleitung für WorkBuddy folgen | Kein Hook-Installer für QClaw; WorkBuddy separat prüfen |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder (guidance)" /> | [Qoder (guidance)](../../docs/qoder-integration.md) | Anweisungen | `tokenjuice install qoder` | `AGENTS.md`; für den Hook zum Ersetzen des Ergebnisses `qoder-cli` verwenden |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder CLI" /> | [Qoder CLI](../../docs/qoder-integration.md) | Ersetzen des Ergebnisses | `tokenjuice install qoder-cli` | Natives `PostToolUse`; unabhängig von den unten aufgeführten Qoder-Anweisungen |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="QoderWork skills" /> | [QoderWork skills](../../docs/qoderwork-integration.md) | Anweisungen | `tokenjuice install qoderwork` | Skill mit Anweisungen unter `~/.qoderwork/skills/tokenjuice/SKILL.md` |
| — | [QwenPaw](../../docs/qwenpaw-integration.md) | Anweisungen per Arbeitsbereichs-Skill | Den [mitgelieferten Skill](../../packaging/skills/qwenpaw/tokenjuice/SKILL.md) mit der QwenPaw-Option `--agent-id` importieren | Arbeitsbereich explizit auswählen; nativer Import und Befehlsausführung nicht verifiziert |
| <img width="48" height="48" src="../../docs/logos/qodo.png" alt="Qodo Code Review" /> | [Qodo Code Review](../../docs/qodo-integration.md) | Anweisungen | `tokenjuice install qodo` | `.pr_agent.toml` |
| <img width="48" height="48" src="../../docs/logos/qwen-code.png" alt="Qwen Code" /> | [Qwen Code](../../docs/qwen-code-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install qwen-code` | `.qwen/settings.json` |
| <img width="48" height="48" src="../../docs/logos/qwenwork.png" alt="QwenWork" /> | [QwenWork](../../docs/qwenwork-integration.md) | Anweisungen | `tokenjuice install qwenwork` | Skill mit Anweisungen unter `~/.qwenwork/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/replit.png" alt="Replit Agent" /> | [Replit Agent](../../docs/replit-integration.md) | Anweisungen | `tokenjuice install replit` | `replit.md` |
| <img width="48" height="48" src="../../docs/logos/roo.png" alt="Roo Code" /> | [Roo Code](../../docs/roo-integration.md) | Anweisungen | `tokenjuice install roo` | `.roo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/rovo.png" alt="Rovo Dev CLI" /> | [Rovo Dev CLI](../../docs/rovo-integration.md) | Anweisungen | `tokenjuice install rovo` | `AGENTS.md` |
| — | [Ruler](../../docs/ruler-integration.md) | Anweisungen | `tokenjuice install ruler` | `.ruler/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/stagewise.png" alt="Stagewise" /> | [Stagewise](../../docs/stagewise-integration.md) | Anweisungen | `tokenjuice install stagewise` | `.stagewise/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/swe-agent.png" alt="SWE-agent" /> | [SWE-agent](../../docs/swe-agent-integration.md) | Anweisungen | `tokenjuice install swe-agent` | `.swe-agent/tokenjuice.yaml` |
| <img width="48" height="48" src="../../docs/logos/t3-code.png" alt="T3 Code" /> | [T3 Code](../../docs/t3-code-integration.md) | Anbieterintegration | Den gewählten Anbieter konfigurieren: Codex, Claude Code oder OpenCode | Auf dem Rechner installieren, der die Tools ausführt; kein separater Installer für T3 |
| <img width="48" height="48" src="../../docs/logos/tabby.png" alt="Tabby" /> | [Tabby](../../docs/tabby-integration.md) | Anweisungen | `tokenjuice install tabby` | `~/.tabby/config.toml` |
| <img width="48" height="48" src="../../docs/logos/tabnine.png" alt="Tabnine CLI" /> | [Tabnine CLI](../../docs/tabnine-integration.md) | Anweisungen | `tokenjuice install tabnine` | `TABNINE.md` |
| <img width="48" height="48" src="../../docs/logos/trae.png" alt="Trae" /> | [Trae](../../docs/trae-integration.md) | Anweisungen | `tokenjuice install trae` | `.trae/rules/project_rules.md` |
| — | [Tuanjie Codely CLI](../../docs/codely-cli-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install codely-cli` | `~/.codely-cli/settings.json`; Beta, im One-Shot-Modus gelten Richtlinieneinschränkungen. Übergabe an das Modell und Cowork-Desktop-App nicht verifiziert |
| <img width="48" height="48" src="../../docs/logos/uipath.png" alt="UiPath for Coding Agents" /> | [UiPath for Coding Agents](../../docs/uipath-integration.md) | Anweisungen | `tokenjuice install uipath` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="VS Code Copilot Chat (Local)" /> | [VS Code Copilot Chat (Local)](../../docs/vscode-copilot-integration.md) | Wrapper vor dem Tool-Aufruf | `tokenjuice install vscode-copilot` | `~/.copilot/hooks/tokenjuice-vscode.json` |
| <img width="48" height="48" src="../../docs/logos/warp.png" alt="Warp" /> | [Warp](../../docs/warp-integration.md) | Anweisungen | `tokenjuice install warp` | `AGENTS.md` / `WARP.md` |
| <img width="48" height="48" src="../../docs/logos/windsurf.png" alt="Windsurf" /> | [Windsurf](../../docs/windsurf-integration.md) | Anweisungen | `tokenjuice install windsurf` | `.windsurf/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/workbuddy.png" alt="WorkBuddy" /> | [WorkBuddy](../../docs/workbuddy-integration.md) | Manueller Skill-Import | Den mitgelieferten [Skill für WorkBuddy](../../packaging/skills/workbuddy/tokenjuice/SKILL.md) importieren | Import und Ausführung in der Desktop-App nicht verifiziert; unabhängig von der CodeBuddy CLI |
| <img width="48" height="48" src="../../docs/logos/zed.png" alt="Zed" /> | [Zed](../../docs/zed-integration.md) | Anweisungen | `tokenjuice install zed` | `.rules` |
| <img width="48" height="48" src="../../docs/logos/zencoder.png" alt="Zencoder" /> | [Zencoder](../../docs/zencoder-integration.md) | Anweisungen | `tokenjuice install zencoder` | `.zencoder/rules/tokenjuice.md` |

Die Logos sind lokal als Kacheln mit Innenabstand für helle und dunkle Designs gespeichert. Ein Strich bedeutet, dass kein verifiziertes Projektlogo verfügbar ist. Siehe [Quellen und Standards für Logos](../../docs/logos/README.md).

### Hinweise zur Installation

Claude Code etwa bindet Befehle vor dem Tool-Aufruf in einen Wrapper ein:

```bash
tokenjuice install claude-code
tokenjuice doctor claude-code
```

Starte je nach Anleitung den Host neu oder beginne eine neue Sitzung.
Ein erfolgreicher Doctor-Check bestätigt die verwaltete Konfiguration. Er belegt nicht, dass der Host sie geladen oder die gekürzte Ausgabe weitergegeben hat.
Mit `tokenjuice uninstall claude-code` entfernst du die von tokenjuice verwaltete Einbindung.

OpenClaw verwendet das externe Plugin `@openclaw/tokenjuice`:

```bash
openclaw plugins install @openclaw/tokenjuice
openclaw config set plugins.entries.tokenjuice.enabled true
openclaw gateway restart
```

Wähle das Plugin passend zu deiner OpenClaw-Version. Hinweise zur Host-Kompatibilität findest du in der [OpenClaw-Anleitung](https://docs.openclaw.ai/tools/tokenjuice).

Der OpenClaw-Adapter kürzt Shell-Ergebnisse, aber keine JavaScript-Ergebnisse aus dem Code Mode.
Eingaben im Code Mode mit dem Feld `code` werden unverändert durchgereicht, selbst wenn OpenClaw
denselben JavaScript-Code zusätzlich über den Alias `command` bereitstellt. Für echte Shell-Befehle im Feld `command`
gelten weiterhin die üblichen Kürzungsregeln und Schutzmaßnahmen für die Ausgabe von Inspektionsbefehlen.

## Befehle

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

`reduce` kürzt vorhandenen Text. `wrap` führt einen Befehl aus und kürzt die dabei erfasste Ausgabe.
`reduce-json` stellt das maschinenlesbare Protokoll für Adapter bereit.
Die [Spezifikation](../../docs/spec.md) beschreibt Optionen, JSON-Hüllen, Regeln und das Speicherverhalten.

## Ausgabe und Speicherung

Host-Integrationen geben beim exakten Lesen von Dateien deren Inhalt unverändert wieder. Andere Ausgaben kürzen sie nach den jeweils dokumentierten Regeln, sofern diese zutreffen.
Mit `--keep-failures` bleiben stdout, stderr und der Exit-Status fehlgeschlagener Befehle innerhalb des Erfassungslimits erhalten.
Automatische Wrapper vor dem Tool-Aufruf aktivieren diese Option.

`--raw` und der Alias `--full` umgehen die Kürzung. Das Erfassungslimit von standardmäßig `4mb` gilt weiterhin.
Erhöhe `--max-capture-bytes`, wenn du mehr Daten erfassen möchtest.

Rohdaten werden nur dann als Artefakte gespeichert, wenn du dies mit `--store` aktivierst.
Die Pi-Erweiterung ist die Ausnahme: Sie speichert bei jeder Umschreibung die ursprünglichen Bytes, die du mit `tokenjuice cat <artifact-id>` abrufen kannst.
Mit `TOKENJUICE_ARTIFACT_DIR` legst du das Verzeichnis für Artefakte fest.

Statistiken verwenden Metadatensegmente mit begrenzter Größe. `tokenjuice stats --limit 1000` zeigt an, wenn nur ein Teil der Daten erfasst ist, und liefert einen Cursor für die nächste Seite.
Setze `TOKENJUICE_STATS=off` oder übergib `--no-stats`, um das Schreiben von Metadaten und Telemetriedaten für das Hook-Debugging zu deaktivieren.

Zuerst werden die integrierten Regeln geladen, dann die Regeln aus `~/.config/tokenjuice/rules` und `.tokenjuice/rules`.
Später geladene Regeln überschreiben frühere Regeln mit derselben ID. Sieh dir die [integrierten Prüfungen für Lean, TLA+ und Entwicklungswerkzeuge](../../docs/rules.md#built-in-checks-and-proof-tools) an
oder [schreibe eine eigene Regel](../../docs/rules.md#shape).

## Dokumentation

- [Dokumentationsübersicht](../../docs/README.md) — alle Integrationsanleitungen und Referenzseiten
- [Katalog der Agentenumgebungen und Frameworks](#katalog-der-agentenumgebungen-und-frameworks) — Einrichtungswege und Speicherorte der Konfiguration
- [Support und Verifizierung](../../docs/adapter-support-matrix.md) — Nachweise und Grenzen der Abnahmetests
- [Spezifikation](../../docs/spec.md) — CLI, Adapterprotokoll, Ausgabekürzung und Speicherung
- [Mitwirken](../../CONTRIBUTING.md) — Entwicklung und Validierung
- [Sicherheit](../../SECURITY.md) — Schwachstellen vertraulich melden

💙 Entwickelt von [Vincent Koc](https://github.com/vincentkoc).
