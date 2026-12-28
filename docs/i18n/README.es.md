<img src="../../docs/tokenjuice.jpg" alt="Banner de tokenjuice"/>

# tokenjuice 🧃

Compactación ligera de la salida para agentes que usan la terminal de forma intensiva.

[![npm](https://img.shields.io/npm/v/tokenjuice)](https://www.npmjs.com/package/tokenjuice)
[![Integración continua](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml)
[![Licencia MIT](https://img.shields.io/github/license/vincentkoc/tokenjuice)](https://github.com/vincentkoc/tokenjuice/blob/main/LICENSE)
[![Patrocinar](https://img.shields.io/badge/Sponsor-30363D?logo=githubsponsors&logoColor=EA4AAA)](https://github.com/sponsors/vincentkoc)

[English](https://github.com/vincentkoc/tokenjuice/blob/main/README.md) · [简体中文](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.zh-CN.md) · [日本語](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ja.md) · [한국어](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ko.md) · **Español** · [Français](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.fr.md) · [Deutsch](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.de.md) · [Русский](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ru.md)

tokenjuice ejecuta comandos que generan mucha salida y devuelve a tu agente un resultado más breve y determinista.
Las reglas en JSON resumen listados, resultados de pruebas, registros de compilación y otras salidas de la terminal.
La interfaz de línea de comandos (CLI) y las integraciones con aplicaciones anfitrionas comparten el mismo núcleo.

## Instalación

Requiere **Node.js 22 o posterior**.

```bash
npm install -g tokenjuice
tokenjuice --version
tokenjuice wrap -- git status
```

Otros gestores de paquetes:

```bash
pnpm add -g tokenjuice
yarn global add tokenjuice
```

Con Homebrew:

```bash
brew tap vincentkoc/tap
brew install tokenjuice
```

Consulta la sección de [distribución](../../docs/distribution.md) para obtener los artefactos de cada versión y los paquetes para Linux.

## Integraciones con aplicaciones anfitrionas

El catálogo incluye entornos de ejecución de agentes para la línea de comandos y los editores, clientes de escritorio, formatos de instrucciones y adaptadores para frameworks.
Cada nombre enlaza a su guía de configuración. La **encapsulación previa al uso de la herramienta** reescribe los comandos antes de ejecutarlos; la **sustitución del resultado** compacta la salida capturada; las **instrucciones** piden al agente que invoque `tokenjuice wrap`, pero no automatizan la llamada.
Las importaciones manuales, los hooks retirados y las opciones experimentales se indican por separado.

Consulta la [matriz de compatibilidad](../../docs/adapter-support-matrix.md) para conocer las versiones probadas y las limitaciones conocidas. El [inventario de verificaciones](../../docs/verification-inventory.md) enumera todos los destinos del instalador y sus alias.
Si la comprobación de doctor es satisfactoria, solo confirma la configuración gestionada. No demuestra que la aplicación anfitriona la haya cargado ni que el modelo haya recibido la salida.

### Catálogo de entornos de ejecución y frameworks

| Logotipo | Entorno de ejecución / cliente / framework | Integración | Instalación | Configuración / límites |
| --- | --- | --- | --- | --- |
| <img width="48" height="48" src="../../docs/logos/adal.png" alt="AdaL CLI" /> | [AdaL CLI](../../docs/adal-integration.md) | Instrucciones | `tokenjuice install adal` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/aether.png" alt="Aether" /> | [Aether](../../docs/aether-integration.md) | Instrucciones | `tokenjuice install aether` | `.aether/tokenjuice.md` / `.aether/settings.json` |
| <img width="48" height="48" src="../../docs/logos/agent-layer.png" alt="Agent Layer" /> | [Agent Layer](../../docs/agent-layer-integration.md) | Instrucciones | `tokenjuice install agent-layer` | `.agent-layer/instructions/tokenjuice.md`; ejecuta `al sync` después de instalar o desinstalar |
| — | [AgentInit](../../docs/agentinit-integration.md) | Instrucciones | `tokenjuice install agentinit` | `AGENTS.md`; ejecuta `agentinit sync` después de instalar o desinstalar |
| <img width="48" height="48" src="../../docs/logos/agentlink.png" alt="Agentlink" /> | [Agentlink](../../docs/agentlink-integration.md) | Instrucciones | `tokenjuice install agentlink` | `AGENTS.md`; ejecuta `agentlink sync` después de instalar o desinstalar |
| <img width="48" height="48" src="../../docs/logos/agentloom.png" alt="Agentloom" /> | [Agentloom](../../docs/agentloom-integration.md) | Instrucciones | `tokenjuice install agentloom` | `.agents/rules/tokenjuice-agentloom.md`; ejecuta `agentloom sync` después de instalar o desinstalar |
| <img width="48" height="48" src="../../docs/logos/agents-cli.png" alt="agents-cli" /> | [agents-cli](../../docs/agents-cli-integration.md) | Instrucciones | `tokenjuice install agents-cli` | `~/.agents/memory/AGENTS.md`; ejecuta `agents sync` después de instalar o desinstalar |
| <img width="48" height="48" src="../../docs/logos/agentsge.png" alt="agents.ge" /> | [agents.ge](../../docs/agentsge-integration.md) | Instrucciones | `tokenjuice install agentsge` | `.agents/rules/tokenjuice-agentsge.md` |
| <img width="48" height="48" src="../../docs/logos/agents-md.png" alt="AGENTS.md" /> | [AGENTS.md](../../docs/agents-md-integration.md) | Instrucciones | `tokenjuice install agents-md` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/agentsmesh.png" alt="AgentsMesh" /> | [AgentsMesh](../../docs/agentsmesh-integration.md) | Instrucciones | `tokenjuice install agentsmesh` | `.agentsmesh/rules/tokenjuice.md`; ejecuta `agentsmesh generate` después de instalar o desinstalar |
| — | [AI Memory Protocol](../../docs/ai-memory-protocol-integration.md) | Instrucciones | `tokenjuice install ai-memory-protocol` | `.memories/memory/preferences.rst` |
| — | [ZCode](../../docs/zcode-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install zcode` | Archivo de usuario `~/.zcode/cli/config.json`; prueba con el agente nativo |
| <img width="48" height="48" src="../../docs/logos/aictl.png" alt="aictl" /> | [aictl](../../docs/aictl-integration.md) | Instrucciones | `tokenjuice install aictl` | `AICTL.md` |
| <img width="48" height="48" src="../../docs/logos/aider.png" alt="Aider" /> | [Aider](../../docs/aider-integration.md) | Instrucciones | `tokenjuice install aider` | `CONVENTIONS.tokenjuice.md` |
| — | [Alma](../../docs/alma-integration.md) | Plugin nativo que interviene antes de usar la herramienta | Copia `dist/hosts/alma/bundle/` en el directorio de plugins de Alma | Encapsula los comandos de Bash en primer plano. Alma controla los permisos. Probado en Alma Server para Linux. |
| <img width="48" height="48" src="../../docs/logos/amazon-q.png" alt="Amazon Q Developer CLI / Kiro compatibility" /> | [Amazon Q Developer CLI / Kiro compatibility](../../docs/amazon-q-integration.md) | Instrucciones | `tokenjuice install amazon-q` | `.amazonq/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/amp.png" alt="Amp" /> | [Amp](../../docs/amp-integration.md) | Instrucciones | `tokenjuice install amp` | `AGENTS.md` / `AGENT.md` / `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/ante.png" alt="Antigma Ante" /> | [Antigma Ante](../../docs/ante-integration.md) | Instrucciones | `tokenjuice install ante` | `AGENTS.md` o `CLAUDE.md` del proyecto |
| <img width="48" height="48" src="../../docs/logos/anywhere-agents.png" alt="anywhere-agents" /> | [anywhere-agents](../../docs/anywhere-agents-integration.md) | Instrucciones | `tokenjuice install anywhere-agents` | `AGENTS.local.md`; ejecuta `anywhere-agents` después de instalar o desinstalar |
| — | [AtomCode](../../docs/atomcode-integration.md) | Habilidad con instrucciones | `tokenjuice install atomcode` | Archivo del proyecto `.atomcode/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/augment.png" alt="Augment" /> | [Augment](../../docs/augment-integration.md) | Instrucciones | `tokenjuice install augment` | `.augment/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/autoclaw.png" alt="AutoClaw" /> | [AutoClaw](../../docs/autoclaw-integration.md) | Configuración manual de la habilidad | Crea una habilidad personalizada siguiendo el [flujo de trabajo](../../packaging/skills/autoclaw/tokenjuice-instructions.md) | Selecciona la habilidad en una conversación nueva; ejecución sin validar |
| <img width="48" height="48" src="../../docs/logos/avante.png" alt="Avante.nvim" /> | [Avante.nvim](../../docs/avante-integration.md) | Instrucciones | `tokenjuice install avante` | `avante.md` |
| <img width="48" height="48" src="../../docs/logos/baz.png" alt="Baz" /> | [Baz](../../docs/baz-integration.md) | Instrucciones | `tokenjuice install baz` | `.baz/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/bito.png" alt="Bito" /> | [Bito](../../docs/bito-integration.md) | Instrucciones | `tokenjuice install bito` | `.bito.yaml` / `.bito/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/blackbox.png" alt="Blackbox CLI" /> | [Blackbox CLI](../../docs/blackbox-integration.md) | Instrucciones | `tokenjuice install blackbox` | `.blackbox/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/blocks.png" alt="Blocks" /> | [Blocks](../../docs/blocks-integration.md) | Instrucciones | `tokenjuice install blocks` | `.agents/skills/tokenjuice-blocks/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/builder.png" alt="Builder" /> | [Builder](../../docs/builder-integration.md) | Instrucciones | `tokenjuice install builder` | `.builder/rules/tokenjuice.mdc` |
| <img width="48" height="48" src="../../docs/logos/charlie.png" alt="Charlie" /> | [Charlie](../../docs/charlie-integration.md) | Instrucciones | `tokenjuice install charlie` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/claude-code.png" alt="Claude Code" /> | [Claude Code](../../docs/spec.md#install-doctor-and-uninstall) | Encapsulación previa al uso de la herramienta | `tokenjuice install claude-code` | `~/.claude/settings.json` |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="Clawdbot" /> | [Clawdbot](../../docs/clawdbot-integration.md) | Instrucciones | `tokenjuice install clawdbot` | `skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cline.png" alt="Cline" /> | [Cline](../../docs/cline-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install cline` | `~/.cline/hooks/PreToolUse` encapsula `run_commands` en espacios de trabajo de confianza |
| <img width="48" height="48" src="../../docs/logos/codeant.png" alt="CodeAnt" /> | [CodeAnt](../../docs/codeant-integration.md) | Instrucciones | `tokenjuice install codeant` | `.codeant/instructions.json` |
| <img width="48" height="48" src="../../docs/logos/codebuddy.png" alt="CodeBuddy" /> | [CodeBuddy](../../docs/codebuddy-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install codebuddy` | `~/.codebuddy/settings.json` |
| <img width="48" height="48" src="../../docs/logos/codebuff.png" alt="Codebuff" /> | [Codebuff](../../docs/codebuff-integration.md) | Instrucciones | `tokenjuice install codebuff` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/codegen.png" alt="Codegen" /> | [Codegen](../../docs/codegen-integration.md) | Instrucciones | `tokenjuice install codegen` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/coder-agents.png" alt="Coder Agents" /> | [Coder Agents](../../docs/coder-agents-integration.md) | Instrucciones | `tokenjuice install coder-agents` | `.agents/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/coderabbit.png" alt="CodeRabbit" /> | [CodeRabbit](../../docs/coderabbit-integration.md) | Instrucciones | `tokenjuice install coderabbit` | `.coderabbit.yaml` |
| <img width="48" height="48" src="../../docs/logos/codex-cli.png" alt="Codex CLI" /> | [Codex CLI](../../docs/codex-integration.md) | Encapsulación explícita | `tokenjuice wrap -- <command>` | Si Codex omite el código de salida, el hook deja la salida intacta. Usa la encapsulación explícita para compactarla. |
| <img width="48" height="48" src="../../docs/logos/command-code.png" alt="Command Code" /> | [Command Code](../../docs/command-code-integration.md) | Encapsulación explícita | `tokenjuice wrap -- <command>` | Se retiró el hook que añadía contenido; aún puedes eliminar de forma selectiva la configuración anterior |
| — | [Community Grok CLI](../../docs/grok-cli-integration.md) | Encapsulación explícita | `tokenjuice wrap -- <command>` | [Hook automático retirado](../../docs/grok-cli-integration.md) |
| <img width="48" height="48" src="../../docs/logos/continue.png" alt="Continue" /> | [Continue](../../docs/continue-integration.md) | Instrucciones | `tokenjuice install continue` | `.continue/rules/tokenjuice.md` |
| — | [Craft Agents](../../docs/craft-agents-integration.md) | Habilidad con instrucciones | `tokenjuice install craft-agents <workspace-dir>` | `skills/tokenjuice/SKILL.md` del espacio de trabajo elegido; requiere selección explícita |
| <img width="48" height="48" src="../../docs/logos/crush.png" alt="Crush" /> | [Crush](../../docs/crush-integration.md) | Instrucciones | `tokenjuice install crush` | `.crush/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cursor.png" alt="Cursor" /> | [Cursor](../../docs/cursor-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install cursor` | `~/.cursor/hooks.json` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="Deep Agents Code" /> | [Deep Agents Code](../../docs/deepagents-integration.md) | Instrucciones | `tokenjuice install deepagents` | `.deepagents/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/deepseek-harness.png" alt="DeepSeek Harness" /> | [DeepSeek Harness](../../docs/deepseek-harness-integration.md) | Plugin nativo | `dsh plugin --profile PROFILE add <bundle>` | Usa `dist/hosts/deepseek-harness/bundle`, incluido en el paquete; PTC requiere encapsulación explícita |
| — | [DevEco Code](../../docs/deveco-integration.md) | Sustitución del resultado | `tokenjuice install deveco` | Plugin nativo de Bash en beta; pendiente de validación con la versión publicada de la aplicación anfitriona |
| <img width="48" height="48" src="../../docs/logos/devin.png" alt="Devin for Terminal" /> | [Devin for Terminal](../../docs/devin-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install devin` | `.devin/hooks.v1.json` |
| <img width="48" height="48" src="../../docs/logos/docker-agent.png" alt="Docker Agent" /> | [Docker Agent](../../docs/docker-agent-integration.md) | Instrucciones | `tokenjuice install docker-agent` | `.docker-agent/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/dot-agents.png" alt="dot-agents" /> | [dot-agents](../../docs/dot-agents-integration.md) | Instrucciones | `tokenjuice install dot-agents` | `~/.agents/rules/global/rules.mdc`; ejecuta `dot-agents sync` después de instalar o desinstalar |
| <img width="48" height="48" src="../../docs/logos/doubao-work.png" alt="Doubao Work" /> | [Doubao Work](../../docs/doubao-work-integration.md) | Importación manual de la habilidad | Importa la [habilidad de Doubao Work](../../packaging/skills/doubao-work/tokenjuice/SKILL.md) incluida en el paquete | Importación personal de archivos o carpetas; ejecución nativa sin validar |
| <img width="48" height="48" src="../../docs/logos/droid.png" alt="Droid (Factory CLI)" /> | [Droid (Factory CLI)](../../docs/droid-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install droid` | `~/.factory/hooks.json` o configuración anterior |
| — | [Empryo / SoulForge](../../docs/empryo-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install empryo` (alias `soulforge`) | Hook del proyecto en `.soulforge/config.json`. Consulta los [límites de salida](../../docs/empryo-integration.md#native-acceptance-and-limits). |
| <img width="48" height="48" src="../../docs/logos/eca.png" alt="ECA" /> | [ECA](../../docs/eca-integration.md) | Instrucciones | `tokenjuice install eca` | `.eca/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/elyra.png" alt="Elyra" /> | [Elyra](../../docs/elyra-integration.md) | Instrucciones | `tokenjuice install elyra` | `.elyra/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/fastmcp.png" alt="FastMCP" /> | [FastMCP](../../docs/framework-integrations.md#fastmcp) | Middleware de Python | `pip install 'tokenjuice-integrations[fastmcp]'` | Añade `TokenjuiceMiddleware` al servidor o al proxy; solo se aplica al tráfico MCP que pasa por él |
| <img width="48" height="48" src="../../docs/logos/firebase-studio.png" alt="Firebase Studio" /> | [Firebase Studio](../../docs/firebase-studio-integration.md) | Instrucciones | `tokenjuice install firebase-studio` | `.idx/airules.md` |
| <img width="48" height="48" src="../../docs/logos/forgecode.png" alt="ForgeCode" /> | [ForgeCode](../../docs/forgecode-integration.md) | Instrucciones | `tokenjuice install forgecode` | `AGENTS.md` |
| — | [fx](../../docs/fx-integration.md) | Instrucciones | `tokenjuice install fx` | `AGENTS.md` del proyecto; define `FX_PROJECT_DIR` para usar otro espacio de trabajo |
| <img width="48" height="48" src="../../docs/logos/gemini-cli.png" alt="Gemini CLI" /> | [Gemini CLI](../../docs/gemini-cli-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install gemini-cli` | `~/.gemini/settings.json`; encapsulación de comandos mediante `BeforeTool` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot CLI" /> | [GitHub Copilot CLI](../../docs/copilot-cli-integration.md) | Sustitución del resultado | `tokenjuice install copilot-cli` | Hook de usuario en `$COPILOT_HOME/hooks/tokenjuice-cli.json` para los resultados de comandos de Bash que finalizan con éxito |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot coding agent" /> | [GitHub Copilot coding agent](../../docs/copilot-agent-integration.md) | Sustitución del resultado | `tokenjuice install copilot-agent` | `.github/hooks/tokenjuice-agent.json` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot SDK" /> | [GitHub Copilot SDK](../../docs/framework-integrations.md#github-copilot-sdk) | Hook de resultados del SDK | `createCopilotSdkHooks()` de `tokenjuice/copilot-sdk` | Combínalo con los hooks `onPostToolUse` de la aplicación; solo para comandos de Bash que finalizan con éxito |
| <img width="48" height="48" src="../../docs/logos/gitlab-duo.png" alt="GitLab Duo Agent Platform" /> | [GitLab Duo Agent Platform](../../docs/gitlab-duo-integration.md) | Instrucciones | `tokenjuice install gitlab-duo` | `.gitlab/duo/chat-rules.md` |
| <img width="48" height="48" src="../../docs/logos/antigravity.png" alt="Google Antigravity" /> | [Google Antigravity](../../docs/antigravity-integration.md) | Instrucciones | `tokenjuice install antigravity` | `.agents/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/goose.png" alt="Goose" /> | [Goose](../../docs/goose-integration.md) | Instrucciones | `tokenjuice install goose` | `.goosehints` |
| <img width="48" height="48" src="../../docs/logos/gptme.png" alt="gptme" /> | [gptme](../../docs/gptme-integration.md) | Instrucciones | `tokenjuice install gptme` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/greptile.png" alt="Greptile" /> | [Greptile](../../docs/greptile-integration.md) | Instrucciones | `tokenjuice install greptile` | `.greptile/rules.md` |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Bot" /> | [Grok Bot](../../docs/grok-bot-integration.md) | Instrucciones experimentales | `tokenjuice install grok-bot` | Regla local experimental; [flujo de trabajo para la habilidad en la nube](../../docs/grok-bot-integration.md) |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Build" /> | [Grok Build](../../docs/grok-build-integration.md) | Instrucciones | `tokenjuice install grok-build` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/hermes.png" alt="Hermes" /> | [Hermes](../../docs/framework-integrations.md#hermes) | Plugin nativo | Copia el bundle incluido en el paquete y ejecuta `hermes plugins enable tokenjuice` | Directorio nativo de plugins de usuario; `transform_terminal_output` |
| <img width="48" height="48" src="../../docs/logos/bob.png" alt="IBM Bob Shell" /> | [IBM Bob Shell](../../docs/bob-integration.md) | Instrucciones | `tokenjuice install bob` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jean2.png" alt="Jean2" /> | [Jean2](../../docs/jean2-integration.md) | Instrucciones | `tokenjuice install jean2` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jetbrains-ai.png" alt="JetBrains AI Assistant" /> | [JetBrains AI Assistant](../../docs/jetbrains-ai-integration.md) | Instrucciones | `tokenjuice install jetbrains-ai` | `.aiassistant/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/jules.png" alt="Jules" /> | [Jules](../../docs/jules-integration.md) | Instrucciones | `tokenjuice install jules` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/junie.png" alt="Junie" /> | [Junie](../../docs/junie-integration.md) | Instrucciones | `tokenjuice install junie` | `.junie/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/kilo.png" alt="Kilo Code" /> | [Kilo Code](../../docs/kilo-integration.md) | Instrucciones | `tokenjuice install kilo` | `kilo.jsonc` o `.kilo/kilo.jsonc` + `.kilo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/kimi-code-cli.png" alt="Kimi Code CLI" /> | [Kimi Code CLI](../../docs/kimi-integration.md) | Encapsulación explícita | `tokenjuice wrap -- <command>` | [Hook automático retirado](../../docs/kimi-integration.md) |
| <img width="48" height="48" src="../../docs/logos/kiro.png" alt="Kiro" /> | [Kiro](../../docs/kiro-integration.md) | Instrucciones | `tokenjuice install kiro` | `.kiro/steering/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/knowns.png" alt="Knowns" /> | [Knowns](../../docs/knowns-integration.md) | Instrucciones | `tokenjuice install knowns` | `KNOWNS.md` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="LangChain" /> | [LangChain](../../docs/framework-integrations.md#langchain) | Middleware de Python | `pip install 'tokenjuice-integrations[langchain]'` | Añade `TokenjuiceMiddleware` con un decodificador explícito de resultados del shell |
| — | [LeanCTL](../../docs/leanctl-integration.md) | Instrucciones | `tokenjuice install leanctl` | `.leanctl/instructions.md` |
| <img width="48" height="48" src="../../docs/logos/localcode.png" alt="LocalCode" /> | [LocalCode](../../docs/localcode-integration.md) | Herramienta bajo demanda (beta) | `tokenjuice install localcode` | `~/.localcode/plugins/tokenjuice/` |
| <img width="48" height="48" src="../../docs/logos/mastra.png" alt="Mastra" /> | [Mastra](../../docs/framework-integrations.md#mastra) | Procesador de salida | `createMastraProcessor()` de `tokenjuice/mastra` | Añádelo a `outputProcessors` con los callbacks de decodificación y sustitución de la aplicación |
| <img width="48" height="48" src="../../docs/logos/mcp-agent.png" alt="mcp-agent" /> | [mcp-agent](../../docs/mcp-agent-integration.md) | Instrucciones | `tokenjuice install mcp-agent` | `.mcp-agent/agents/tokenjuice.md` |
| — | [miniQ](../../docs/miniq-integration.md) | Habilidad con instrucciones | `tokenjuice install miniq` | Directorio del proyecto `.miniq/skills`; detección y ejecución sin verificar en un entorno real |
| <img width="48" height="48" src="../../docs/logos/mini-swe-agent.png" alt="mini-SWE-agent" /> | [mini-SWE-agent](../../docs/mini-swe-agent-integration.md) | Instrucciones | `tokenjuice install mini-swe-agent` | `.mini-swe-agent/tokenjuice.yaml` |
| — | [MiniMax Code](../../docs/minimax-code-integration.md) | Plugin nativo / encapsulación previa al uso de la herramienta | Copia el plugin incluido en el paquete en el catálogo local activo y ejecuta `mcode plugin enable tokenjuice@local` | Bash en primer plano; carga nativa y entrega al modelo sin validar |
| — | [MiMo Code](../../docs/mimo-code-integration.md) | Sustitución del resultado (beta) | `tokenjuice install mimo-code` | `tool.execute.after` compacta la salida de los comandos de Bash que finalizan con éxito y conserva el código de salida |
| <img width="48" height="48" src="../../docs/logos/mistral-vibe.png" alt="Mistral Vibe" /> | [Mistral Vibe](../../docs/mistral-vibe-integration.md) | Instrucciones | `tokenjuice install mistral-vibe` | `AGENTS.md` |
| — | [Muse Code](../../docs/muse-code-integration.md) | Instrucciones | `tokenjuice install muse-code` | Habilidad del proyecto en `.agents/skills/tokenjuice/SKILL.md`; detección nativa pendiente de verificación |
| <img width="48" height="48" src="../../docs/logos/mux-xum.png" alt="Mux / Xum" /> | [Mux / Xum](../../docs/mux-integration.md) | Encapsulación explícita | `tokenjuice wrap -- <command>` | [Hook automático retirado](../../docs/mux-integration.md) |
| — | [nanobot](../../docs/nanobot-integration.md) | Instrucciones | `tokenjuice install nanobot` | `<workspace>/skills/tokenjuice/SKILL.md`; define `NANOBOT_WORKSPACE` para espacios de trabajo personalizados |
| — | [NovaKit CLI](../../docs/novakit-integration.md) | Instrucciones | `tokenjuice install novakit` | `NOVAKIT.md` |
| — | [Snow CLI](../../docs/snow-cli-integration.md) | Sustitución del resultado (beta) | `tokenjuice install snow-cli` | `afterToolCall` compacta stdout si el comando de la terminal finaliza con éxito y conserva stderr |
| — | [Paimon](../../docs/paimon-integration.md) | Habilidad con instrucciones | `tokenjuice install paimon` | Habilidades nativas de usuario; validación pendiente en un entorno real |
| — | [Mister Morph](../../docs/mister-morph-integration.md) | Habilidad con instrucciones | `tokenjuice install mister-morph` | Habilidades nativas de usuario; validación pendiente en un entorno real |
| — | [Shelley](../../docs/shelley-integration.md) | Habilidad con instrucciones | `tokenjuice install shelley` | Habilidades nativas de usuario; validación pendiente en un entorno real |
| <img width="48" height="48" src="../../docs/logos/ona.png" alt="Ona Agent" /> | [Ona Agent](../../docs/ona-integration.md) | Instrucciones | `tokenjuice install ona` | `.ona/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/open-interpreter.png" alt="Open Interpreter" /> | [Open Interpreter](../../docs/open-interpreter-integration.md) | Instrucciones | `tokenjuice install open-interpreter` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/openwebui.png" alt="Open WebUI" /> | [Open WebUI](../../docs/openwebui-integration.md) | Importación manual de la herramienta (beta) | `tokenjuice install openwebui` | `.openwebui/tools/tokenjuice_compact.py`; después, impórtalo en Workspace Tools |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="OpenClaw" /> | [OpenClaw](https://docs.openclaw.ai/tools/tokenjuice) | Plugin externo | `openclaw plugins install @openclaw/tokenjuice` | `~/.openclaw/openclaw.json`; activa el plugin y reinicia Gateway (véase más abajo) |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V1" /> | [OpenCode V1](../../docs/spec.md#install-doctor-and-uninstall) | Sustitución del resultado | `tokenjuice install opencode` | `~/.config/opencode/plugins/tokenjuice.js` |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V2" /> | [OpenCode V2](../../docs/opencode-v2-integration.md) | Sustitución del resultado | `tokenjuice install opencode-v2` | Compacta los resultados de `shell` en primer plano. Instala la versión V2 del plugin en el equipo donde se ejecuta el servidor. |
| — | [oh-my-pi (omp)](../../docs/omp-integration.md) | Extensión nativa del paquete | `omp plugin install tokenjuice` | La extensión del paquete OMP compacta los resultados de los comandos de Bash que finalizan con éxito en primer plano |
| — | [OpenHanako / HanaAgent](../../docs/openhanako-integration.md) | Plugin nativo de resultados | Copia `dist/hosts/openhanako/bundle/` en el directorio de plugins de Hana | Verificado en app-core para Linux con resultados de llamadas a `exec_command` ya finalizadas. Las sesiones de escritorio y de PTY siguen sin verificarse. |
| <img width="48" height="48" src="../../docs/logos/openhands.png" alt="OpenHands" /> | [OpenHands](../../docs/openhands-integration.md) | Encapsulación explícita | `tokenjuice wrap -- <command>` | Encapsulación manual; [eliminación de hooks antiguos](../../docs/openhands-integration.md) |
| — | [OmO](../../docs/omo-integration.md) | Sustitución del resultado | `tokenjuice install omo` | La versión independiente de OmO procesa los resultados de Bash de nivel superior y conserva las lecturas exactas, la salida sin procesar y los fallos |
| <img width="48" height="48" src="../../docs/logos/pi.png" alt="pi" /> | [pi](../../docs/spec.md#install-doctor-and-uninstall) | Sustitución del resultado | `tokenjuice install pi` | `~/.pi/agent/extensions/tokenjuice.js` |
| — | [pi-go](../../docs/pi-go-integration.md) | Instrucciones | `tokenjuice install pi-go` | `.pi/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/plandex.png" alt="Plandex" /> | [Plandex](../../docs/plandex-integration.md) | Instrucciones | `tokenjuice install plandex` | `PLANDEX.tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/qclaw.png" alt="QClaw" /> | [QClaw](../../docs/qclaw-migration.md) | Solo migración | Sigue la guía de migración de WorkBuddy | No hay instalador de hooks para QClaw; valida WorkBuddy por separado |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder (guidance)" /> | [Qoder (guidance)](../../docs/qoder-integration.md) | Instrucciones | `tokenjuice install qoder` | `AGENTS.md`; usa `qoder-cli` para el hook de sustitución |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder CLI" /> | [Qoder CLI](../../docs/qoder-integration.md) | Sustitución del resultado | `tokenjuice install qoder-cli` | `PostToolUse` nativo; independiente de las instrucciones de Qoder que figuran más abajo |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="QoderWork skills" /> | [QoderWork skills](../../docs/qoderwork-integration.md) | Instrucciones | `tokenjuice install qoderwork` | Habilidad con instrucciones en `~/.qoderwork/skills/tokenjuice/SKILL.md` |
| — | [QwenPaw](../../docs/qwenpaw-integration.md) | Instrucciones mediante una habilidad del espacio de trabajo | Importa la [habilidad incluida en el paquete](../../packaging/skills/qwenpaw/tokenjuice/SKILL.md) con la opción `--agent-id` de QwenPaw | Selección explícita del espacio de trabajo; importación nativa y ejecución de comandos sin validar |
| <img width="48" height="48" src="../../docs/logos/qodo.png" alt="Qodo Code Review" /> | [Qodo Code Review](../../docs/qodo-integration.md) | Instrucciones | `tokenjuice install qodo` | `.pr_agent.toml` |
| <img width="48" height="48" src="../../docs/logos/qwen-code.png" alt="Qwen Code" /> | [Qwen Code](../../docs/qwen-code-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install qwen-code` | `.qwen/settings.json` |
| <img width="48" height="48" src="../../docs/logos/qwenwork.png" alt="QwenWork" /> | [QwenWork](../../docs/qwenwork-integration.md) | Instrucciones | `tokenjuice install qwenwork` | Habilidad con instrucciones en `~/.qwenwork/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/replit.png" alt="Replit Agent" /> | [Replit Agent](../../docs/replit-integration.md) | Instrucciones | `tokenjuice install replit` | `replit.md` |
| <img width="48" height="48" src="../../docs/logos/roo.png" alt="Roo Code" /> | [Roo Code](../../docs/roo-integration.md) | Instrucciones | `tokenjuice install roo` | `.roo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/rovo.png" alt="Rovo Dev CLI" /> | [Rovo Dev CLI](../../docs/rovo-integration.md) | Instrucciones | `tokenjuice install rovo` | `AGENTS.md` |
| — | [Ruler](../../docs/ruler-integration.md) | Instrucciones | `tokenjuice install ruler` | `.ruler/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/stagewise.png" alt="Stagewise" /> | [Stagewise](../../docs/stagewise-integration.md) | Instrucciones | `tokenjuice install stagewise` | `.stagewise/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/swe-agent.png" alt="SWE-agent" /> | [SWE-agent](../../docs/swe-agent-integration.md) | Instrucciones | `tokenjuice install swe-agent` | `.swe-agent/tokenjuice.yaml` |
| <img width="48" height="48" src="../../docs/logos/t3-code.png" alt="T3 Code" /> | [T3 Code](../../docs/t3-code-integration.md) | Integración con el proveedor | Configura el proveedor elegido: Codex, Claude Code u OpenCode | Instala tokenjuice en el equipo que ejecuta las herramientas; no hay un instalador específico para T3 |
| <img width="48" height="48" src="../../docs/logos/tabby.png" alt="Tabby" /> | [Tabby](../../docs/tabby-integration.md) | Instrucciones | `tokenjuice install tabby` | `~/.tabby/config.toml` |
| <img width="48" height="48" src="../../docs/logos/tabnine.png" alt="Tabnine CLI" /> | [Tabnine CLI](../../docs/tabnine-integration.md) | Instrucciones | `tokenjuice install tabnine` | `TABNINE.md` |
| <img width="48" height="48" src="../../docs/logos/trae.png" alt="Trae" /> | [Trae](../../docs/trae-integration.md) | Instrucciones | `tokenjuice install trae` | `.trae/rules/project_rules.md` |
| — | [Tuanjie Codely CLI](../../docs/codely-cli-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install codely-cli` | `~/.codely-cli/settings.json`; en beta, se aplican las restricciones de la política del modo de ejecución única. Entrega al modelo y versión de escritorio de Cowork sin verificar |
| <img width="48" height="48" src="../../docs/logos/uipath.png" alt="UiPath for Coding Agents" /> | [UiPath for Coding Agents](../../docs/uipath-integration.md) | Instrucciones | `tokenjuice install uipath` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="VS Code Copilot Chat (Local)" /> | [VS Code Copilot Chat (Local)](../../docs/vscode-copilot-integration.md) | Encapsulación previa al uso de la herramienta | `tokenjuice install vscode-copilot` | `~/.copilot/hooks/tokenjuice-vscode.json` |
| <img width="48" height="48" src="../../docs/logos/warp.png" alt="Warp" /> | [Warp](../../docs/warp-integration.md) | Instrucciones | `tokenjuice install warp` | `AGENTS.md` / `WARP.md` |
| <img width="48" height="48" src="../../docs/logos/windsurf.png" alt="Windsurf" /> | [Windsurf](../../docs/windsurf-integration.md) | Instrucciones | `tokenjuice install windsurf` | `.windsurf/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/workbuddy.png" alt="WorkBuddy" /> | [WorkBuddy](../../docs/workbuddy-integration.md) | Importación manual de la habilidad | Importa la [habilidad de WorkBuddy](../../packaging/skills/workbuddy/tokenjuice/SKILL.md) incluida en el paquete | Importación y ejecución en la aplicación de escritorio sin validar; independiente de CodeBuddy CLI |
| <img width="48" height="48" src="../../docs/logos/zed.png" alt="Zed" /> | [Zed](../../docs/zed-integration.md) | Instrucciones | `tokenjuice install zed` | `.rules` |
| <img width="48" height="48" src="../../docs/logos/zencoder.png" alt="Zencoder" /> | [Zencoder](../../docs/zencoder-integration.md) | Instrucciones | `tokenjuice install zencoder` | `.zencoder/rules/tokenjuice.md` |

Los logotipos se guardan localmente en recuadros con margen interior para los temas claro y oscuro. Una raya indica que no hay un logotipo verificado del proyecto; consulta las [fuentes y normas de los logotipos](../../docs/logos/README.md).

### Notas de instalación

Por ejemplo, Claude Code encapsula los comandos antes de usar la herramienta:

```bash
tokenjuice install claude-code
tokenjuice doctor claude-code
```

Reinicia la aplicación anfitriona o inicia una sesión nueva, según indique su guía.
Si la comprobación de doctor es satisfactoria, confirma la configuración gestionada. No demuestra que la aplicación anfitriona la haya cargado ni que haya entregado la salida compactada.
Usa `tokenjuice uninstall claude-code` para retirar la configuración de integración que gestiona tokenjuice.

OpenClaw usa el plugin externo `@openclaw/tokenjuice`:

```bash
openclaw plugins install @openclaw/tokenjuice
openclaw config set plugins.entries.tokenjuice.enabled true
openclaw gateway restart
```

Elige una versión del plugin compatible con tu versión de OpenClaw. Consulta la [guía de OpenClaw](https://docs.openclaw.ai/tools/tokenjuice) para comprobar la compatibilidad.

El adaptador de OpenClaw compacta los resultados del shell, no los de JavaScript en Code Mode.
Las entradas de Code Mode que contienen `code` pasan sin cambios, incluso cuando OpenClaw
también proporciona ese código JavaScript mediante el alias `command`. Si `command` contiene un comando real del shell,
se siguen aplicando la compactación habitual y las protecciones de la salida de los comandos de inspección.

## Comandos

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

`reduce` compacta texto existente. `wrap` ejecuta un comando y compacta la salida que captura.
`reduce-json` ofrece el protocolo de comunicación programática para los adaptadores.
Consulta la [especificación](../../docs/spec.md) para conocer las opciones, las envolturas JSON, las reglas y el funcionamiento del almacenamiento.

## Salida y almacenamiento

Las integraciones con aplicaciones anfitrionas conservan intacto el contenido leído de los archivos y aplican su política de compactación documentada a las salidas que cumplen los requisitos.
Usa `--keep-failures` para conservar stdout, stderr y el código de salida de los comandos fallidos, dentro del límite de captura.
Los mecanismos que encapsulan automáticamente los comandos antes de usar la herramienta activan esta opción.

`--raw` y su alias `--full` evitan la reducción. El límite de captura sigue vigente y su valor predeterminado es `4mb`.
Aumenta el valor de `--max-capture-bytes` si necesitas capturar más datos.

El almacenamiento de artefactos sin procesar solo se activa si usas `--store`.
La extensión de Pi es la excepción: guarda los bytes originales de cada reescritura para que puedas recuperarlos con `tokenjuice cat <artifact-id>`.
Define `TOKENJUICE_ARTIFACT_DIR` para elegir el directorio de artefactos.

Las estadísticas usan segmentos de metadatos de tamaño limitado. `tokenjuice stats --limit 1000` indica si la cobertura es parcial y proporciona un cursor para la página siguiente.
Define `TOKENJUICE_STATS=off` o pasa `--no-stats` para desactivar la escritura de metadatos y de telemetría de depuración de los hooks.

Se cargan las reglas integradas, las de `~/.config/tokenjuice/rules` y las de `.tokenjuice/rules`.
Las reglas de cada capa sustituyen a las de capas anteriores con el mismo ID. Consulta las [comprobaciones integradas para Lean, TLA+ y herramientas de desarrollo](../../docs/rules.md#built-in-checks-and-proof-tools)
o [escribe tu propia regla](../../docs/rules.md#shape).

## Documentación

- [Índice de la documentación](../../docs/README.md) — todas las guías de integración y páginas de referencia
- [Catálogo de entornos de ejecución y frameworks](#catálogo-de-entornos-de-ejecución-y-frameworks) — métodos de instalación y ubicación de la configuración
- [Compatibilidad y verificación](../../docs/adapter-support-matrix.md) — pruebas y límites de validación
- [Especificación](../../docs/spec.md) — CLI, protocolo de los adaptadores, compactación y almacenamiento
- [Cómo contribuir](../../CONTRIBUTING.md) — desarrollo y validación
- [Seguridad](../../SECURITY.md) — cómo notificar vulnerabilidades en privado

💙 Creado por [Vincent Koc](https://github.com/vincentkoc).
