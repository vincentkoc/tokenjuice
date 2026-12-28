<img src="../../docs/tokenjuice.jpg" alt="Bannière de tokenjuice"/>

# tokenjuice 🧃

Compactage léger des sorties pour les agents qui utilisent intensivement le terminal.

[![npm](https://img.shields.io/npm/v/tokenjuice)](https://www.npmjs.com/package/tokenjuice)
[![Intégration continue](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml)
[![Licence MIT](https://img.shields.io/github/license/vincentkoc/tokenjuice)](https://github.com/vincentkoc/tokenjuice/blob/main/LICENSE)
[![Soutenir](https://img.shields.io/badge/Sponsor-30363D?logo=githubsponsors&logoColor=EA4AAA)](https://github.com/sponsors/vincentkoc)

[English](https://github.com/vincentkoc/tokenjuice/blob/main/README.md) · [简体中文](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.zh-CN.md) · [日本語](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ja.md) · [한국어](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ko.md) · [Español](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.es.md) · **Français** · [Deutsch](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.de.md) · [Русский](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ru.md)

tokenjuice exécute les commandes qui produisent beaucoup de texte et renvoie à votre agent une sortie plus concise et déterministe.
Des règles au format JSON résument les listes, les résultats des tests, les journaux de compilation et les autres sorties du terminal.
L’interface en ligne de commande (CLI) et les intégrations aux applications hôtes reposent sur le même noyau.

## Installation

Nécessite **Node.js 22 ou une version ultérieure**.

```bash
npm install -g tokenjuice
tokenjuice --version
tokenjuice wrap -- git status
```

Autres gestionnaires de paquets :

```bash
pnpm add -g tokenjuice
yarn global add tokenjuice
```

Avec Homebrew :

```bash
brew tap vincentkoc/tap
brew install tokenjuice
```

Consultez la section [distribution](../../docs/distribution.md) pour obtenir les artefacts de chaque version et les paquets Linux.

## Intégrations aux applications hôtes

Le catalogue ci-dessous couvre les environnements d’exécution d’agents en ligne de commande et dans les éditeurs, les clients de bureau, les formats d’instructions et les adaptateurs pour frameworks.
Chaque nom renvoie au guide de configuration correspondant. L’**encapsulation avant l’appel de l’outil** réécrit les commandes avant leur exécution ; le **remplacement du résultat** compacte la sortie capturée ; les **consignes** demandent à l’agent d’appeler `tokenjuice wrap`, sans automatiser l’appel.
Les importations manuelles, les hooks retirés et les méthodes expérimentales sont signalés séparément.

Consultez la [matrice de compatibilité](../../docs/adapter-support-matrix.md) pour connaître les versions testées et les limites connues. L’[inventaire des vérifications](../../docs/verification-inventory.md) répertorie toutes les cibles du programme d’installation et leurs alias.
Si le contrôle effectué par doctor réussit, il confirme uniquement la configuration gérée. Il ne prouve ni que l’application hôte l’a chargée ni que le modèle a reçu la sortie.

### Catalogue des environnements d’exécution et des frameworks

| Logo | Environnement d’exécution / client / framework | Intégration | Installation | Configuration / limites |
| --- | --- | --- | --- | --- |
| <img width="48" height="48" src="../../docs/logos/adal.png" alt="AdaL CLI" /> | [AdaL CLI](../../docs/adal-integration.md) | Consignes | `tokenjuice install adal` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/aether.png" alt="Aether" /> | [Aether](../../docs/aether-integration.md) | Consignes | `tokenjuice install aether` | `.aether/tokenjuice.md` / `.aether/settings.json` |
| <img width="48" height="48" src="../../docs/logos/agent-layer.png" alt="Agent Layer" /> | [Agent Layer](../../docs/agent-layer-integration.md) | Consignes | `tokenjuice install agent-layer` | `.agent-layer/instructions/tokenjuice.md` ; exécutez `al sync` après l’installation ou la désinstallation |
| — | [AgentInit](../../docs/agentinit-integration.md) | Consignes | `tokenjuice install agentinit` | `AGENTS.md` ; exécutez `agentinit sync` après l’installation ou la désinstallation |
| <img width="48" height="48" src="../../docs/logos/agentlink.png" alt="Agentlink" /> | [Agentlink](../../docs/agentlink-integration.md) | Consignes | `tokenjuice install agentlink` | `AGENTS.md` ; exécutez `agentlink sync` après l’installation ou la désinstallation |
| <img width="48" height="48" src="../../docs/logos/agentloom.png" alt="Agentloom" /> | [Agentloom](../../docs/agentloom-integration.md) | Consignes | `tokenjuice install agentloom` | `.agents/rules/tokenjuice-agentloom.md` ; exécutez `agentloom sync` après l’installation ou la désinstallation |
| <img width="48" height="48" src="../../docs/logos/agents-cli.png" alt="agents-cli" /> | [agents-cli](../../docs/agents-cli-integration.md) | Consignes | `tokenjuice install agents-cli` | `~/.agents/memory/AGENTS.md` ; exécutez `agents sync` après l’installation ou la désinstallation |
| <img width="48" height="48" src="../../docs/logos/agentsge.png" alt="agents.ge" /> | [agents.ge](../../docs/agentsge-integration.md) | Consignes | `tokenjuice install agentsge` | `.agents/rules/tokenjuice-agentsge.md` |
| <img width="48" height="48" src="../../docs/logos/agents-md.png" alt="AGENTS.md" /> | [AGENTS.md](../../docs/agents-md-integration.md) | Consignes | `tokenjuice install agents-md` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/agentsmesh.png" alt="AgentsMesh" /> | [AgentsMesh](../../docs/agentsmesh-integration.md) | Consignes | `tokenjuice install agentsmesh` | `.agentsmesh/rules/tokenjuice.md` ; exécutez `agentsmesh generate` après l’installation ou la désinstallation |
| — | [AI Memory Protocol](../../docs/ai-memory-protocol-integration.md) | Consignes | `tokenjuice install ai-memory-protocol` | `.memories/memory/preferences.rst` |
| — | [ZCode](../../docs/zcode-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install zcode` | Fichier utilisateur `~/.zcode/cli/config.json` ; test avec l’agent natif |
| <img width="48" height="48" src="../../docs/logos/aictl.png" alt="aictl" /> | [aictl](../../docs/aictl-integration.md) | Consignes | `tokenjuice install aictl` | `AICTL.md` |
| <img width="48" height="48" src="../../docs/logos/aider.png" alt="Aider" /> | [Aider](../../docs/aider-integration.md) | Consignes | `tokenjuice install aider` | `CONVENTIONS.tokenjuice.md` |
| — | [Alma](../../docs/alma-integration.md) | Plugin natif intervenant avant l’appel de l’outil | Copiez `dist/hosts/alma/bundle/` dans le répertoire des plugins d’Alma | Encapsule les commandes Bash exécutées au premier plan. Alma gère les autorisations. Testé sur Alma Server sous Linux. |
| <img width="48" height="48" src="../../docs/logos/amazon-q.png" alt="Amazon Q Developer CLI / Kiro compatibility" /> | [Amazon Q Developer CLI / Kiro compatibility](../../docs/amazon-q-integration.md) | Consignes | `tokenjuice install amazon-q` | `.amazonq/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/amp.png" alt="Amp" /> | [Amp](../../docs/amp-integration.md) | Consignes | `tokenjuice install amp` | `AGENTS.md` / `AGENT.md` / `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/ante.png" alt="Antigma Ante" /> | [Antigma Ante](../../docs/ante-integration.md) | Consignes | `tokenjuice install ante` | `AGENTS.md` ou `CLAUDE.md` du projet |
| <img width="48" height="48" src="../../docs/logos/anywhere-agents.png" alt="anywhere-agents" /> | [anywhere-agents](../../docs/anywhere-agents-integration.md) | Consignes | `tokenjuice install anywhere-agents` | `AGENTS.local.md` ; exécutez `anywhere-agents` après l’installation ou la désinstallation |
| — | [AtomCode](../../docs/atomcode-integration.md) | Compétence fournissant des consignes | `tokenjuice install atomcode` | Fichier du projet `.atomcode/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/augment.png" alt="Augment" /> | [Augment](../../docs/augment-integration.md) | Consignes | `tokenjuice install augment` | `.augment/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/autoclaw.png" alt="AutoClaw" /> | [AutoClaw](../../docs/autoclaw-integration.md) | Configuration manuelle de la compétence | Créez une compétence personnalisée en suivant la [procédure](../../packaging/skills/autoclaw/tokenjuice-instructions.md) | Sélectionnez la compétence dans une nouvelle conversation ; exécution non validée |
| <img width="48" height="48" src="../../docs/logos/avante.png" alt="Avante.nvim" /> | [Avante.nvim](../../docs/avante-integration.md) | Consignes | `tokenjuice install avante` | `avante.md` |
| <img width="48" height="48" src="../../docs/logos/baz.png" alt="Baz" /> | [Baz](../../docs/baz-integration.md) | Consignes | `tokenjuice install baz` | `.baz/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/bito.png" alt="Bito" /> | [Bito](../../docs/bito-integration.md) | Consignes | `tokenjuice install bito` | `.bito.yaml` / `.bito/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/blackbox.png" alt="Blackbox CLI" /> | [Blackbox CLI](../../docs/blackbox-integration.md) | Consignes | `tokenjuice install blackbox` | `.blackbox/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/blocks.png" alt="Blocks" /> | [Blocks](../../docs/blocks-integration.md) | Consignes | `tokenjuice install blocks` | `.agents/skills/tokenjuice-blocks/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/builder.png" alt="Builder" /> | [Builder](../../docs/builder-integration.md) | Consignes | `tokenjuice install builder` | `.builder/rules/tokenjuice.mdc` |
| <img width="48" height="48" src="../../docs/logos/charlie.png" alt="Charlie" /> | [Charlie](../../docs/charlie-integration.md) | Consignes | `tokenjuice install charlie` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/claude-code.png" alt="Claude Code" /> | [Claude Code](../../docs/spec.md#install-doctor-and-uninstall) | Encapsulation avant l’appel de l’outil | `tokenjuice install claude-code` | `~/.claude/settings.json` |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="Clawdbot" /> | [Clawdbot](../../docs/clawdbot-integration.md) | Consignes | `tokenjuice install clawdbot` | `skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cline.png" alt="Cline" /> | [Cline](../../docs/cline-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install cline` | `~/.cline/hooks/PreToolUse` encapsule `run_commands` dans les espaces de travail de confiance |
| <img width="48" height="48" src="../../docs/logos/codeant.png" alt="CodeAnt" /> | [CodeAnt](../../docs/codeant-integration.md) | Consignes | `tokenjuice install codeant` | `.codeant/instructions.json` |
| <img width="48" height="48" src="../../docs/logos/codebuddy.png" alt="CodeBuddy" /> | [CodeBuddy](../../docs/codebuddy-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install codebuddy` | `~/.codebuddy/settings.json` |
| <img width="48" height="48" src="../../docs/logos/codebuff.png" alt="Codebuff" /> | [Codebuff](../../docs/codebuff-integration.md) | Consignes | `tokenjuice install codebuff` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/codegen.png" alt="Codegen" /> | [Codegen](../../docs/codegen-integration.md) | Consignes | `tokenjuice install codegen` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/coder-agents.png" alt="Coder Agents" /> | [Coder Agents](../../docs/coder-agents-integration.md) | Consignes | `tokenjuice install coder-agents` | `.agents/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/coderabbit.png" alt="CodeRabbit" /> | [CodeRabbit](../../docs/coderabbit-integration.md) | Consignes | `tokenjuice install coderabbit` | `.coderabbit.yaml` |
| <img width="48" height="48" src="../../docs/logos/codex-cli.png" alt="Codex CLI" /> | [Codex CLI](../../docs/codex-integration.md) | Encapsulation explicite | `tokenjuice wrap -- <command>` | Si Codex omet le code de sortie, le hook laisse la sortie intacte. Utilisez l’encapsulation explicite pour la compacter. |
| <img width="48" height="48" src="../../docs/logos/command-code.png" alt="Command Code" /> | [Command Code](../../docs/command-code-integration.md) | Encapsulation explicite | `tokenjuice wrap -- <command>` | Le hook qui ajoutait du contenu a été retiré ; le nettoyage ciblé de l’ancienne configuration reste possible |
| — | [Community Grok CLI](../../docs/grok-cli-integration.md) | Encapsulation explicite | `tokenjuice wrap -- <command>` | [Hook automatique retiré](../../docs/grok-cli-integration.md) |
| <img width="48" height="48" src="../../docs/logos/continue.png" alt="Continue" /> | [Continue](../../docs/continue-integration.md) | Consignes | `tokenjuice install continue` | `.continue/rules/tokenjuice.md` |
| — | [Craft Agents](../../docs/craft-agents-integration.md) | Compétence fournissant des consignes | `tokenjuice install craft-agents <workspace-dir>` | `skills/tokenjuice/SKILL.md` de l’espace de travail choisi ; sélection explicite requise |
| <img width="48" height="48" src="../../docs/logos/crush.png" alt="Crush" /> | [Crush](../../docs/crush-integration.md) | Consignes | `tokenjuice install crush` | `.crush/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cursor.png" alt="Cursor" /> | [Cursor](../../docs/cursor-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install cursor` | `~/.cursor/hooks.json` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="Deep Agents Code" /> | [Deep Agents Code](../../docs/deepagents-integration.md) | Consignes | `tokenjuice install deepagents` | `.deepagents/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/deepseek-harness.png" alt="DeepSeek Harness" /> | [DeepSeek Harness](../../docs/deepseek-harness-integration.md) | Plugin natif | `dsh plugin --profile PROFILE add <bundle>` | Utilisez `dist/hosts/deepseek-harness/bundle`, fourni dans le paquet ; PTC nécessite une encapsulation explicite |
| — | [DevEco Code](../../docs/deveco-integration.md) | Remplacement du résultat | `tokenjuice install deveco` | Plugin Bash natif en bêta ; validation en attente sur la version publiée de l’application hôte |
| <img width="48" height="48" src="../../docs/logos/devin.png" alt="Devin for Terminal" /> | [Devin for Terminal](../../docs/devin-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install devin` | `.devin/hooks.v1.json` |
| <img width="48" height="48" src="../../docs/logos/docker-agent.png" alt="Docker Agent" /> | [Docker Agent](../../docs/docker-agent-integration.md) | Consignes | `tokenjuice install docker-agent` | `.docker-agent/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/dot-agents.png" alt="dot-agents" /> | [dot-agents](../../docs/dot-agents-integration.md) | Consignes | `tokenjuice install dot-agents` | `~/.agents/rules/global/rules.mdc` ; exécutez `dot-agents sync` après l’installation ou la désinstallation |
| <img width="48" height="48" src="../../docs/logos/doubao-work.png" alt="Doubao Work" /> | [Doubao Work](../../docs/doubao-work-integration.md) | Importation manuelle de la compétence | Importez la [compétence Doubao Work](../../packaging/skills/doubao-work/tokenjuice/SKILL.md) fournie dans le paquet | Importation de fichiers ou de dossiers dans l’espace personnel ; exécution native non validée |
| <img width="48" height="48" src="../../docs/logos/droid.png" alt="Droid (Factory CLI)" /> | [Droid (Factory CLI)](../../docs/droid-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install droid` | `~/.factory/hooks.json` ou anciens paramètres |
| — | [Empryo / SoulForge](../../docs/empryo-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install empryo` (alias `soulforge`) | Hook du projet dans `.soulforge/config.json`. Consultez les [limites de sortie](../../docs/empryo-integration.md#native-acceptance-and-limits). |
| <img width="48" height="48" src="../../docs/logos/eca.png" alt="ECA" /> | [ECA](../../docs/eca-integration.md) | Consignes | `tokenjuice install eca` | `.eca/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/elyra.png" alt="Elyra" /> | [Elyra](../../docs/elyra-integration.md) | Consignes | `tokenjuice install elyra` | `.elyra/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/fastmcp.png" alt="FastMCP" /> | [FastMCP](../../docs/framework-integrations.md#fastmcp) | Middleware Python | `pip install 'tokenjuice-integrations[fastmcp]'` | Ajoutez `TokenjuiceMiddleware` au serveur ou au proxy ; seul le trafic MCP qui y transite est traité |
| <img width="48" height="48" src="../../docs/logos/firebase-studio.png" alt="Firebase Studio" /> | [Firebase Studio](../../docs/firebase-studio-integration.md) | Consignes | `tokenjuice install firebase-studio` | `.idx/airules.md` |
| <img width="48" height="48" src="../../docs/logos/forgecode.png" alt="ForgeCode" /> | [ForgeCode](../../docs/forgecode-integration.md) | Consignes | `tokenjuice install forgecode` | `AGENTS.md` |
| — | [fx](../../docs/fx-integration.md) | Consignes | `tokenjuice install fx` | `AGENTS.md` du projet ; définissez `FX_PROJECT_DIR` pour utiliser un autre espace de travail |
| <img width="48" height="48" src="../../docs/logos/gemini-cli.png" alt="Gemini CLI" /> | [Gemini CLI](../../docs/gemini-cli-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install gemini-cli` | `~/.gemini/settings.json` ; encapsulation des commandes via `BeforeTool` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot CLI" /> | [GitHub Copilot CLI](../../docs/copilot-cli-integration.md) | Remplacement du résultat | `tokenjuice install copilot-cli` | Hook utilisateur dans `$COPILOT_HOME/hooks/tokenjuice-cli.json` pour les résultats des commandes Bash exécutées avec succès |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot coding agent" /> | [GitHub Copilot coding agent](../../docs/copilot-agent-integration.md) | Remplacement du résultat | `tokenjuice install copilot-agent` | `.github/hooks/tokenjuice-agent.json` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot SDK" /> | [GitHub Copilot SDK](../../docs/framework-integrations.md#github-copilot-sdk) | Hook de traitement des résultats du SDK | `createCopilotSdkHooks()` de `tokenjuice/copilot-sdk` | Combinez-le avec les hooks `onPostToolUse` de l’application ; uniquement pour les commandes Bash exécutées avec succès |
| <img width="48" height="48" src="../../docs/logos/gitlab-duo.png" alt="GitLab Duo Agent Platform" /> | [GitLab Duo Agent Platform](../../docs/gitlab-duo-integration.md) | Consignes | `tokenjuice install gitlab-duo` | `.gitlab/duo/chat-rules.md` |
| <img width="48" height="48" src="../../docs/logos/antigravity.png" alt="Google Antigravity" /> | [Google Antigravity](../../docs/antigravity-integration.md) | Consignes | `tokenjuice install antigravity` | `.agents/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/goose.png" alt="Goose" /> | [Goose](../../docs/goose-integration.md) | Consignes | `tokenjuice install goose` | `.goosehints` |
| <img width="48" height="48" src="../../docs/logos/gptme.png" alt="gptme" /> | [gptme](../../docs/gptme-integration.md) | Consignes | `tokenjuice install gptme` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/greptile.png" alt="Greptile" /> | [Greptile](../../docs/greptile-integration.md) | Consignes | `tokenjuice install greptile` | `.greptile/rules.md` |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Bot" /> | [Grok Bot](../../docs/grok-bot-integration.md) | Consignes expérimentales | `tokenjuice install grok-bot` | Règle locale expérimentale ; [procédure pour la compétence dans le cloud](../../docs/grok-bot-integration.md) |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Build" /> | [Grok Build](../../docs/grok-build-integration.md) | Consignes | `tokenjuice install grok-build` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/hermes.png" alt="Hermes" /> | [Hermes](../../docs/framework-integrations.md#hermes) | Plugin natif | Copiez le bundle fourni, puis exécutez `hermes plugins enable tokenjuice` | Répertoire natif des plugins utilisateur ; `transform_terminal_output` |
| <img width="48" height="48" src="../../docs/logos/bob.png" alt="IBM Bob Shell" /> | [IBM Bob Shell](../../docs/bob-integration.md) | Consignes | `tokenjuice install bob` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jean2.png" alt="Jean2" /> | [Jean2](../../docs/jean2-integration.md) | Consignes | `tokenjuice install jean2` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jetbrains-ai.png" alt="JetBrains AI Assistant" /> | [JetBrains AI Assistant](../../docs/jetbrains-ai-integration.md) | Consignes | `tokenjuice install jetbrains-ai` | `.aiassistant/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/jules.png" alt="Jules" /> | [Jules](../../docs/jules-integration.md) | Consignes | `tokenjuice install jules` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/junie.png" alt="Junie" /> | [Junie](../../docs/junie-integration.md) | Consignes | `tokenjuice install junie` | `.junie/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/kilo.png" alt="Kilo Code" /> | [Kilo Code](../../docs/kilo-integration.md) | Consignes | `tokenjuice install kilo` | `kilo.jsonc` ou `.kilo/kilo.jsonc` + `.kilo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/kimi-code-cli.png" alt="Kimi Code CLI" /> | [Kimi Code CLI](../../docs/kimi-integration.md) | Encapsulation explicite | `tokenjuice wrap -- <command>` | [Hook automatique retiré](../../docs/kimi-integration.md) |
| <img width="48" height="48" src="../../docs/logos/kiro.png" alt="Kiro" /> | [Kiro](../../docs/kiro-integration.md) | Consignes | `tokenjuice install kiro` | `.kiro/steering/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/knowns.png" alt="Knowns" /> | [Knowns](../../docs/knowns-integration.md) | Consignes | `tokenjuice install knowns` | `KNOWNS.md` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="LangChain" /> | [LangChain](../../docs/framework-integrations.md#langchain) | Middleware Python | `pip install 'tokenjuice-integrations[langchain]'` | Ajoutez `TokenjuiceMiddleware` en spécifiant un décodeur de résultats du shell |
| — | [LeanCTL](../../docs/leanctl-integration.md) | Consignes | `tokenjuice install leanctl` | `.leanctl/instructions.md` |
| <img width="48" height="48" src="../../docs/logos/localcode.png" alt="LocalCode" /> | [LocalCode](../../docs/localcode-integration.md) | Outil à la demande (bêta) | `tokenjuice install localcode` | `~/.localcode/plugins/tokenjuice/` |
| <img width="48" height="48" src="../../docs/logos/mastra.png" alt="Mastra" /> | [Mastra](../../docs/framework-integrations.md#mastra) | Processeur de sortie | `createMastraProcessor()` de `tokenjuice/mastra` | Ajoutez-le à `outputProcessors` avec les fonctions de rappel de l’application pour le décodage et le remplacement |
| <img width="48" height="48" src="../../docs/logos/mcp-agent.png" alt="mcp-agent" /> | [mcp-agent](../../docs/mcp-agent-integration.md) | Consignes | `tokenjuice install mcp-agent` | `.mcp-agent/agents/tokenjuice.md` |
| — | [miniQ](../../docs/miniq-integration.md) | Compétence fournissant des consignes | `tokenjuice install miniq` | Répertoire du projet `.miniq/skills` ; détection et exécution non vérifiées en conditions réelles |
| <img width="48" height="48" src="../../docs/logos/mini-swe-agent.png" alt="mini-SWE-agent" /> | [mini-SWE-agent](../../docs/mini-swe-agent-integration.md) | Consignes | `tokenjuice install mini-swe-agent` | `.mini-swe-agent/tokenjuice.yaml` |
| — | [MiniMax Code](../../docs/minimax-code-integration.md) | Plugin natif / encapsulation avant l’appel de l’outil | Copiez le plugin fourni dans le catalogue local actif, puis exécutez `mcode plugin enable tokenjuice@local` | Bash au premier plan ; chargement natif et transmission au modèle non validés |
| — | [MiMo Code](../../docs/mimo-code-integration.md) | Remplacement du résultat (bêta) | `tokenjuice install mimo-code` | `tool.execute.after` compacte la sortie des commandes Bash exécutées avec succès et conserve le code de sortie |
| <img width="48" height="48" src="../../docs/logos/mistral-vibe.png" alt="Mistral Vibe" /> | [Mistral Vibe](../../docs/mistral-vibe-integration.md) | Consignes | `tokenjuice install mistral-vibe` | `AGENTS.md` |
| — | [Muse Code](../../docs/muse-code-integration.md) | Consignes | `tokenjuice install muse-code` | Compétence du projet dans `.agents/skills/tokenjuice/SKILL.md` ; détection native en attente de vérification |
| <img width="48" height="48" src="../../docs/logos/mux-xum.png" alt="Mux / Xum" /> | [Mux / Xum](../../docs/mux-integration.md) | Encapsulation explicite | `tokenjuice wrap -- <command>` | [Hook automatique retiré](../../docs/mux-integration.md) |
| — | [nanobot](../../docs/nanobot-integration.md) | Consignes | `tokenjuice install nanobot` | `<workspace>/skills/tokenjuice/SKILL.md` ; définissez `NANOBOT_WORKSPACE` pour les espaces de travail personnalisés |
| — | [NovaKit CLI](../../docs/novakit-integration.md) | Consignes | `tokenjuice install novakit` | `NOVAKIT.md` |
| — | [Snow CLI](../../docs/snow-cli-integration.md) | Remplacement du résultat (bêta) | `tokenjuice install snow-cli` | `afterToolCall` compacte stdout si la commande du terminal réussit et conserve stderr |
| — | [Paimon](../../docs/paimon-integration.md) | Compétence fournissant des consignes | `tokenjuice install paimon` | Compétences utilisateur natives ; validation en conditions réelles en attente |
| — | [Mister Morph](../../docs/mister-morph-integration.md) | Compétence fournissant des consignes | `tokenjuice install mister-morph` | Compétences utilisateur natives ; validation en conditions réelles en attente |
| — | [Shelley](../../docs/shelley-integration.md) | Compétence fournissant des consignes | `tokenjuice install shelley` | Compétences utilisateur natives ; validation en conditions réelles en attente |
| <img width="48" height="48" src="../../docs/logos/ona.png" alt="Ona Agent" /> | [Ona Agent](../../docs/ona-integration.md) | Consignes | `tokenjuice install ona` | `.ona/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/open-interpreter.png" alt="Open Interpreter" /> | [Open Interpreter](../../docs/open-interpreter-integration.md) | Consignes | `tokenjuice install open-interpreter` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/openwebui.png" alt="Open WebUI" /> | [Open WebUI](../../docs/openwebui-integration.md) | Importation manuelle de l’outil (bêta) | `tokenjuice install openwebui` | `.openwebui/tools/tokenjuice_compact.py` ; importez ensuite ce fichier dans Workspace Tools |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="OpenClaw" /> | [OpenClaw](https://docs.openclaw.ai/tools/tokenjuice) | Plugin externe | `openclaw plugins install @openclaw/tokenjuice` | `~/.openclaw/openclaw.json` ; activez le plugin et redémarrez Gateway (voir ci-dessous) |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V1" /> | [OpenCode V1](../../docs/spec.md#install-doctor-and-uninstall) | Remplacement du résultat | `tokenjuice install opencode` | `~/.config/opencode/plugins/tokenjuice.js` |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V2" /> | [OpenCode V2](../../docs/opencode-v2-integration.md) | Remplacement du résultat | `tokenjuice install opencode-v2` | Compacte les résultats de `shell` au premier plan. Installez la V2 du plugin sur la machine qui exécute le serveur. |
| — | [oh-my-pi (omp)](../../docs/omp-integration.md) | Extension native du paquet | `omp plugin install tokenjuice` | L’extension du paquet OMP compacte les résultats des commandes Bash exécutées avec succès au premier plan |
| — | [OpenHanako / HanaAgent](../../docs/openhanako-integration.md) | Plugin natif de traitement des résultats | Copiez `dist/hosts/openhanako/bundle/` dans le répertoire des plugins de Hana | Vérifié sur app-core sous Linux pour les résultats des appels à `exec_command` terminés. Les sessions de bureau et les sessions PTY restent à vérifier. |
| <img width="48" height="48" src="../../docs/logos/openhands.png" alt="OpenHands" /> | [OpenHands](../../docs/openhands-integration.md) | Encapsulation explicite | `tokenjuice wrap -- <command>` | Encapsulation manuelle ; [nettoyage des anciens hooks](../../docs/openhands-integration.md) |
| — | [OmO](../../docs/omo-integration.md) | Remplacement du résultat | `tokenjuice install omo` | La version autonome d’OmO traite les résultats Bash de premier niveau et préserve les lectures exactes, les sorties brutes et les échecs |
| <img width="48" height="48" src="../../docs/logos/pi.png" alt="pi" /> | [pi](../../docs/spec.md#install-doctor-and-uninstall) | Remplacement du résultat | `tokenjuice install pi` | `~/.pi/agent/extensions/tokenjuice.js` |
| — | [pi-go](../../docs/pi-go-integration.md) | Consignes | `tokenjuice install pi-go` | `.pi/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/plandex.png" alt="Plandex" /> | [Plandex](../../docs/plandex-integration.md) | Consignes | `tokenjuice install plandex` | `PLANDEX.tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/qclaw.png" alt="QClaw" /> | [QClaw](../../docs/qclaw-migration.md) | Migration uniquement | Suivez le guide de migration de WorkBuddy | Aucun programme d’installation de hooks pour QClaw ; validez WorkBuddy séparément |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder (guidance)" /> | [Qoder (guidance)](../../docs/qoder-integration.md) | Consignes | `tokenjuice install qoder` | `AGENTS.md` ; utilisez `qoder-cli` pour le hook de remplacement |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder CLI" /> | [Qoder CLI](../../docs/qoder-integration.md) | Remplacement du résultat | `tokenjuice install qoder-cli` | `PostToolUse` natif ; indépendant des consignes pour Qoder ci-dessous |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="QoderWork skills" /> | [QoderWork skills](../../docs/qoderwork-integration.md) | Consignes | `tokenjuice install qoderwork` | Compétence fournissant des consignes dans `~/.qoderwork/skills/tokenjuice/SKILL.md` |
| — | [QwenPaw](../../docs/qwenpaw-integration.md) | Consignes fournies par une compétence de l’espace de travail | Importez la [compétence fournie](../../packaging/skills/qwenpaw/tokenjuice/SKILL.md) avec l’option `--agent-id` de QwenPaw | Sélection explicite de l’espace de travail ; importation native et exécution des commandes non validées |
| <img width="48" height="48" src="../../docs/logos/qodo.png" alt="Qodo Code Review" /> | [Qodo Code Review](../../docs/qodo-integration.md) | Consignes | `tokenjuice install qodo` | `.pr_agent.toml` |
| <img width="48" height="48" src="../../docs/logos/qwen-code.png" alt="Qwen Code" /> | [Qwen Code](../../docs/qwen-code-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install qwen-code` | `.qwen/settings.json` |
| <img width="48" height="48" src="../../docs/logos/qwenwork.png" alt="QwenWork" /> | [QwenWork](../../docs/qwenwork-integration.md) | Consignes | `tokenjuice install qwenwork` | Compétence fournissant des consignes dans `~/.qwenwork/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/replit.png" alt="Replit Agent" /> | [Replit Agent](../../docs/replit-integration.md) | Consignes | `tokenjuice install replit` | `replit.md` |
| <img width="48" height="48" src="../../docs/logos/roo.png" alt="Roo Code" /> | [Roo Code](../../docs/roo-integration.md) | Consignes | `tokenjuice install roo` | `.roo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/rovo.png" alt="Rovo Dev CLI" /> | [Rovo Dev CLI](../../docs/rovo-integration.md) | Consignes | `tokenjuice install rovo` | `AGENTS.md` |
| — | [Ruler](../../docs/ruler-integration.md) | Consignes | `tokenjuice install ruler` | `.ruler/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/stagewise.png" alt="Stagewise" /> | [Stagewise](../../docs/stagewise-integration.md) | Consignes | `tokenjuice install stagewise` | `.stagewise/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/swe-agent.png" alt="SWE-agent" /> | [SWE-agent](../../docs/swe-agent-integration.md) | Consignes | `tokenjuice install swe-agent` | `.swe-agent/tokenjuice.yaml` |
| <img width="48" height="48" src="../../docs/logos/t3-code.png" alt="T3 Code" /> | [T3 Code](../../docs/t3-code-integration.md) | Intégration au fournisseur | Configurez le fournisseur choisi : Codex, Claude Code ou OpenCode | Installez tokenjuice sur la machine qui exécute les outils ; aucun programme d’installation distinct pour T3 |
| <img width="48" height="48" src="../../docs/logos/tabby.png" alt="Tabby" /> | [Tabby](../../docs/tabby-integration.md) | Consignes | `tokenjuice install tabby` | `~/.tabby/config.toml` |
| <img width="48" height="48" src="../../docs/logos/tabnine.png" alt="Tabnine CLI" /> | [Tabnine CLI](../../docs/tabnine-integration.md) | Consignes | `tokenjuice install tabnine` | `TABNINE.md` |
| <img width="48" height="48" src="../../docs/logos/trae.png" alt="Trae" /> | [Trae](../../docs/trae-integration.md) | Consignes | `tokenjuice install trae` | `.trae/rules/project_rules.md` |
| — | [Tuanjie Codely CLI](../../docs/codely-cli-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install codely-cli` | `~/.codely-cli/settings.json` ; en bêta, les restrictions de la politique du mode d’exécution unique s’appliquent. Transmission au modèle et application de bureau Cowork non vérifiées |
| <img width="48" height="48" src="../../docs/logos/uipath.png" alt="UiPath for Coding Agents" /> | [UiPath for Coding Agents](../../docs/uipath-integration.md) | Consignes | `tokenjuice install uipath` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="VS Code Copilot Chat (Local)" /> | [VS Code Copilot Chat (Local)](../../docs/vscode-copilot-integration.md) | Encapsulation avant l’appel de l’outil | `tokenjuice install vscode-copilot` | `~/.copilot/hooks/tokenjuice-vscode.json` |
| <img width="48" height="48" src="../../docs/logos/warp.png" alt="Warp" /> | [Warp](../../docs/warp-integration.md) | Consignes | `tokenjuice install warp` | `AGENTS.md` / `WARP.md` |
| <img width="48" height="48" src="../../docs/logos/windsurf.png" alt="Windsurf" /> | [Windsurf](../../docs/windsurf-integration.md) | Consignes | `tokenjuice install windsurf` | `.windsurf/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/workbuddy.png" alt="WorkBuddy" /> | [WorkBuddy](../../docs/workbuddy-integration.md) | Importation manuelle de la compétence | Importez la [compétence WorkBuddy](../../packaging/skills/workbuddy/tokenjuice/SKILL.md) fournie dans le paquet | Importation et exécution dans l’application de bureau non validées ; intégration distincte de CodeBuddy CLI |
| <img width="48" height="48" src="../../docs/logos/zed.png" alt="Zed" /> | [Zed](../../docs/zed-integration.md) | Consignes | `tokenjuice install zed` | `.rules` |
| <img width="48" height="48" src="../../docs/logos/zencoder.png" alt="Zencoder" /> | [Zencoder](../../docs/zencoder-integration.md) | Consignes | `tokenjuice install zencoder` | `.zencoder/rules/tokenjuice.md` |

Les logos sont stockés localement dans des vignettes avec une marge intérieure pour les thèmes clair et sombre. Un tiret indique qu’aucun logo vérifié du projet n’est disponible ; consultez les [sources et normes relatives aux logos](../../docs/logos/README.md).

### Notes d’installation

Par exemple, Claude Code encapsule les commandes avant l’appel de l’outil :

```bash
tokenjuice install claude-code
tokenjuice doctor claude-code
```

Redémarrez l’application hôte ou ouvrez une nouvelle session, selon les indications du guide correspondant.
Si le contrôle effectué par doctor réussit, il confirme la configuration gérée. Il ne prouve pas que l’application hôte l’a chargée ni qu’elle a transmis la sortie compactée.
Utilisez `tokenjuice uninstall claude-code` pour supprimer la configuration d’intégration gérée par tokenjuice.

OpenClaw utilise le plugin externe `@openclaw/tokenjuice` :

```bash
openclaw plugins install @openclaw/tokenjuice
openclaw config set plugins.entries.tokenjuice.enabled true
openclaw gateway restart
```

Choisissez une version du plugin compatible avec votre version d’OpenClaw. Consultez le [guide d’OpenClaw](https://docs.openclaw.ai/tools/tokenjuice) pour vérifier la compatibilité.

L’adaptateur OpenClaw compacte les résultats du shell, mais pas ceux du code JavaScript exécuté en Code Mode.
Les entrées de Code Mode contenant `code` sont transmises telles quelles, même si OpenClaw
fournit aussi ce code JavaScript via l’alias `command`. Lorsque `command` contient une véritable commande shell,
le compactage habituel et les protections des sorties des commandes d’inspection continuent de s’appliquer.

## Commandes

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

`reduce` compacte du texte existant. `wrap` exécute une commande et compacte la sortie capturée.
`reduce-json` fournit le protocole de communication automatisée des adaptateurs.
Consultez la [spécification](../../docs/spec.md) pour en savoir plus sur les options, les enveloppes JSON, les règles et le fonctionnement du stockage.

## Sortie et stockage

Les intégrations aux applications hôtes préservent à l’identique le contenu lu dans les fichiers et appliquent leur politique de compactage documentée aux sorties qui en remplissent les critères.
Utilisez `--keep-failures` pour conserver stdout, stderr et le code de sortie des commandes qui échouent, dans la limite de capture.
Les mécanismes d’encapsulation automatique qui interviennent avant l’appel de l’outil activent cette option.

`--raw` et son alias `--full` désactivent la réduction. La limite de capture reste applicable et vaut `4mb` par défaut.
Augmentez la valeur de `--max-capture-bytes` si vous devez capturer davantage de données.

Le stockage des artefacts bruts ne s’active que si vous utilisez `--store`.
L’extension Pi fait exception : elle enregistre les octets bruts de chaque réécriture pour que vous puissiez les récupérer avec `tokenjuice cat <artifact-id>`.
Définissez `TOKENJUICE_ARTIFACT_DIR` pour choisir le répertoire des artefacts.

Les statistiques reposent sur des segments de métadonnées de taille limitée. `tokenjuice stats --limit 1000` signale toute couverture partielle et fournit un curseur pour la page suivante.
Définissez `TOKENJUICE_STATS=off` ou passez l’option `--no-stats` pour désactiver l’écriture des métadonnées et des données de télémétrie de débogage des hooks.

Les règles intégrées sont chargées en premier, puis celles de `~/.config/tokenjuice/rules` et de `.tokenjuice/rules`.
Les règles de chaque couche remplacent celles des couches précédentes qui portent le même identifiant. Consultez les [vérifications intégrées pour Lean, TLA+ et les outils de développement](../../docs/rules.md#built-in-checks-and-proof-tools)
ou [rédigez votre propre règle](../../docs/rules.md#shape).

## Documentation

- [Index de la documentation](../../docs/README.md) — tous les guides d’intégration et toutes les pages de référence
- [Catalogue des environnements d’exécution et des frameworks](#catalogue-des-environnements-dexécution-et-des-frameworks) — méthodes d’installation et emplacement des fichiers de configuration
- [Compatibilité et vérification](../../docs/adapter-support-matrix.md) — éléments de preuve et limites de la validation
- [Spécification](../../docs/spec.md) — CLI, protocole des adaptateurs, compactage et stockage
- [Contribuer](../../CONTRIBUTING.md) — développement et validation
- [Sécurité](../../SECURITY.md) — signalement confidentiel des vulnérabilités

💙 Créé par [Vincent Koc](https://github.com/vincentkoc).
