<img src="../../docs/tokenjuice.jpg" alt="tokenjuice のバナー"/>

# tokenjuice 🧃

ターミナルを多用するエージェントのワークフロー向けに、出力をコンパクトにまとめる軽量ツールです。

[![npm](https://img.shields.io/npm/v/tokenjuice)](https://www.npmjs.com/package/tokenjuice)
[![継続的インテグレーション](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml)
[![MIT ライセンス](https://img.shields.io/github/license/vincentkoc/tokenjuice)](https://github.com/vincentkoc/tokenjuice/blob/main/LICENSE)
[![スポンサーになる](https://img.shields.io/badge/Sponsor-30363D?logo=githubsponsors&logoColor=EA4AAA)](https://github.com/sponsors/vincentkoc)

[English](https://github.com/vincentkoc/tokenjuice/blob/main/README.md) · [简体中文](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.zh-CN.md) · **日本語** · [한국어](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ko.md) · [Español](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.es.md) · [Français](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.fr.md) · [Deutsch](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.de.md) · [Русский](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ru.md)

tokenjuice は出力量の多いコマンドを実行し、結果を短くまとめてエージェントに返します。同じ出力からは常に同じ要約が得られます。
一覧表示やテスト結果、ビルドログなど、ターミナルの出力を JSON で定義したルールに沿って要約します。
CLI とホスト連携は同じコアを使用します。

## インストール

**Node.js 22 以降**が必要です。

```bash
npm install -g tokenjuice
tokenjuice --version
tokenjuice wrap -- git status
```

ほかのパッケージマネージャーを使う場合：

```bash
pnpm add -g tokenjuice
yarn global add tokenjuice
```

Homebrew を使う場合：

```bash
brew tap vincentkoc/tap
brew install tokenjuice
```

リリース成果物と Linux パッケージについては、[配布方法](../../docs/distribution.md)をご覧ください。

## ホストとの連携

以下の一覧では、CLI やエディターのハーネス、デスクトップクライアント、指示ファイルの形式、フレームワーク用アダプターを紹介します。
各名称のリンクからセットアップガイドを開けます。**ツール実行前のラップ**では実行前にコマンドを書き換え、**結果の置き換え**では取得した出力を圧縮します。**ガイダンス**はエージェントに `tokenjuice wrap` の呼び出しを促すもので、自動では実行されません。
手動インポートが必要なもの、廃止されたフック、実験的な連携方法は、それぞれ明記しています。

テスト済みのバージョンと既知の制約は[サポート状況一覧](../../docs/adapter-support-matrix.md)で確認できます。[検証対象一覧](../../docs/verification-inventory.md)には、インストーラーが対応するすべての対象とその別名を記載しています。
doctor のチェックで確認できるのは、tokenjuice が管理する設定だけです。ホストが設定を読み込んだかどうかや、モデルにどのような出力が届いたかは確認できません。

### ハーネスとフレームワークの一覧

| ロゴ | ハーネス / クライアント / フレームワーク | 連携方式 | セットアップ | 設定 / 制限事項 |
| --- | --- | --- | --- | --- |
| <img width="48" height="48" src="../../docs/logos/adal.png" alt="AdaL CLI" /> | [AdaL CLI](../../docs/adal-integration.md) | ガイダンス | `tokenjuice install adal` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/aether.png" alt="Aether" /> | [Aether](../../docs/aether-integration.md) | ガイダンス | `tokenjuice install aether` | `.aether/tokenjuice.md` / `.aether/settings.json` |
| <img width="48" height="48" src="../../docs/logos/agent-layer.png" alt="Agent Layer" /> | [Agent Layer](../../docs/agent-layer-integration.md) | ガイダンス | `tokenjuice install agent-layer` | `.agent-layer/instructions/tokenjuice.md`。インストール後またはアンインストール後に `al sync` を実行 |
| — | [AgentInit](../../docs/agentinit-integration.md) | ガイダンス | `tokenjuice install agentinit` | `AGENTS.md`。インストール後またはアンインストール後に `agentinit sync` を実行 |
| <img width="48" height="48" src="../../docs/logos/agentlink.png" alt="Agentlink" /> | [Agentlink](../../docs/agentlink-integration.md) | ガイダンス | `tokenjuice install agentlink` | `AGENTS.md`。インストール後またはアンインストール後に `agentlink sync` を実行 |
| <img width="48" height="48" src="../../docs/logos/agentloom.png" alt="Agentloom" /> | [Agentloom](../../docs/agentloom-integration.md) | ガイダンス | `tokenjuice install agentloom` | `.agents/rules/tokenjuice-agentloom.md`。インストール後またはアンインストール後に `agentloom sync` を実行 |
| <img width="48" height="48" src="../../docs/logos/agents-cli.png" alt="agents-cli" /> | [agents-cli](../../docs/agents-cli-integration.md) | ガイダンス | `tokenjuice install agents-cli` | `~/.agents/memory/AGENTS.md`。インストール後またはアンインストール後に `agents sync` を実行 |
| <img width="48" height="48" src="../../docs/logos/agentsge.png" alt="agents.ge" /> | [agents.ge](../../docs/agentsge-integration.md) | ガイダンス | `tokenjuice install agentsge` | `.agents/rules/tokenjuice-agentsge.md` |
| <img width="48" height="48" src="../../docs/logos/agents-md.png" alt="AGENTS.md" /> | [AGENTS.md](../../docs/agents-md-integration.md) | ガイダンス | `tokenjuice install agents-md` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/agentsmesh.png" alt="AgentsMesh" /> | [AgentsMesh](../../docs/agentsmesh-integration.md) | ガイダンス | `tokenjuice install agentsmesh` | `.agentsmesh/rules/tokenjuice.md`。インストール後またはアンインストール後に `agentsmesh generate` を実行 |
| — | [AI Memory Protocol](../../docs/ai-memory-protocol-integration.md) | ガイダンス | `tokenjuice install ai-memory-protocol` | `.memories/memory/preferences.rst` |
| — | [ZCode](../../docs/zcode-integration.md) | ツール実行前のラップ | `tokenjuice install zcode` | ユーザー設定 `~/.zcode/cli/config.json`。ネイティブエージェント用のテストフィクスチャあり |
| <img width="48" height="48" src="../../docs/logos/aictl.png" alt="aictl" /> | [aictl](../../docs/aictl-integration.md) | ガイダンス | `tokenjuice install aictl` | `AICTL.md` |
| <img width="48" height="48" src="../../docs/logos/aider.png" alt="Aider" /> | [Aider](../../docs/aider-integration.md) | ガイダンス | `tokenjuice install aider` | `CONVENTIONS.tokenjuice.md` |
| — | [Alma](../../docs/alma-integration.md) | ツール実行前に動作するネイティブプラグイン | `dist/hosts/alma/bundle/` を Alma のプラグインディレクトリにコピー | フォアグラウンドで実行する Bash コマンドをラップします。権限は Alma が管理します。Linux 版 Alma Server でテスト済みです。 |
| <img width="48" height="48" src="../../docs/logos/amazon-q.png" alt="Amazon Q Developer CLI / Kiro compatibility" /> | [Amazon Q Developer CLI / Kiro compatibility](../../docs/amazon-q-integration.md) | ガイダンス | `tokenjuice install amazon-q` | `.amazonq/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/amp.png" alt="Amp" /> | [Amp](../../docs/amp-integration.md) | ガイダンス | `tokenjuice install amp` | `AGENTS.md` / `AGENT.md` / `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/ante.png" alt="Antigma Ante" /> | [Antigma Ante](../../docs/ante-integration.md) | ガイダンス | `tokenjuice install ante` | プロジェクトの `AGENTS.md` または `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/anywhere-agents.png" alt="anywhere-agents" /> | [anywhere-agents](../../docs/anywhere-agents-integration.md) | ガイダンス | `tokenjuice install anywhere-agents` | `AGENTS.local.md`。インストール後またはアンインストール後に `anywhere-agents` を実行 |
| — | [AtomCode](../../docs/atomcode-integration.md) | ガイダンス用スキル | `tokenjuice install atomcode` | プロジェクトの `.atomcode/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/augment.png" alt="Augment" /> | [Augment](../../docs/augment-integration.md) | ガイダンス | `tokenjuice install augment` | `.augment/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/autoclaw.png" alt="AutoClaw" /> | [AutoClaw](../../docs/autoclaw-integration.md) | スキルの手動設定 | [手順](../../packaging/skills/autoclaw/tokenjuice-instructions.md)に従ってカスタムスキルを作成 | 新しい会話でスキルを選択。実行は未検証 |
| <img width="48" height="48" src="../../docs/logos/avante.png" alt="Avante.nvim" /> | [Avante.nvim](../../docs/avante-integration.md) | ガイダンス | `tokenjuice install avante` | `avante.md` |
| <img width="48" height="48" src="../../docs/logos/baz.png" alt="Baz" /> | [Baz](../../docs/baz-integration.md) | ガイダンス | `tokenjuice install baz` | `.baz/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/bito.png" alt="Bito" /> | [Bito](../../docs/bito-integration.md) | ガイダンス | `tokenjuice install bito` | `.bito.yaml` / `.bito/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/blackbox.png" alt="Blackbox CLI" /> | [Blackbox CLI](../../docs/blackbox-integration.md) | ガイダンス | `tokenjuice install blackbox` | `.blackbox/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/blocks.png" alt="Blocks" /> | [Blocks](../../docs/blocks-integration.md) | ガイダンス | `tokenjuice install blocks` | `.agents/skills/tokenjuice-blocks/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/builder.png" alt="Builder" /> | [Builder](../../docs/builder-integration.md) | ガイダンス | `tokenjuice install builder` | `.builder/rules/tokenjuice.mdc` |
| <img width="48" height="48" src="../../docs/logos/charlie.png" alt="Charlie" /> | [Charlie](../../docs/charlie-integration.md) | ガイダンス | `tokenjuice install charlie` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/claude-code.png" alt="Claude Code" /> | [Claude Code](../../docs/spec.md#install-doctor-and-uninstall) | ツール実行前のラップ | `tokenjuice install claude-code` | `~/.claude/settings.json` |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="Clawdbot" /> | [Clawdbot](../../docs/clawdbot-integration.md) | ガイダンス | `tokenjuice install clawdbot` | `skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cline.png" alt="Cline" /> | [Cline](../../docs/cline-integration.md) | ツール実行前のラップ | `tokenjuice install cline` | 信頼済みのワークスペースでは `~/.cline/hooks/PreToolUse` が `run_commands` をラップ |
| <img width="48" height="48" src="../../docs/logos/codeant.png" alt="CodeAnt" /> | [CodeAnt](../../docs/codeant-integration.md) | ガイダンス | `tokenjuice install codeant` | `.codeant/instructions.json` |
| <img width="48" height="48" src="../../docs/logos/codebuddy.png" alt="CodeBuddy" /> | [CodeBuddy](../../docs/codebuddy-integration.md) | ツール実行前のラップ | `tokenjuice install codebuddy` | `~/.codebuddy/settings.json` |
| <img width="48" height="48" src="../../docs/logos/codebuff.png" alt="Codebuff" /> | [Codebuff](../../docs/codebuff-integration.md) | ガイダンス | `tokenjuice install codebuff` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/codegen.png" alt="Codegen" /> | [Codegen](../../docs/codegen-integration.md) | ガイダンス | `tokenjuice install codegen` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/coder-agents.png" alt="Coder Agents" /> | [Coder Agents](../../docs/coder-agents-integration.md) | ガイダンス | `tokenjuice install coder-agents` | `.agents/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/coderabbit.png" alt="CodeRabbit" /> | [CodeRabbit](../../docs/coderabbit-integration.md) | ガイダンス | `tokenjuice install coderabbit` | `.coderabbit.yaml` |
| <img width="48" height="48" src="../../docs/logos/codex-cli.png" alt="Codex CLI" /> | [Codex CLI](../../docs/codex-integration.md) | 明示的なラップ | `tokenjuice wrap -- <command>` | Codex が終了ステータスを返さない場合、フックは出力を変更しません。圧縮するにはコマンドを明示的にラップしてください。 |
| <img width="48" height="48" src="../../docs/logos/command-code.png" alt="Command Code" /> | [Command Code](../../docs/command-code-integration.md) | 明示的なラップ | `tokenjuice wrap -- <command>` | 出力を追記するフックは廃止。旧設定に限定したクリーンアップは引き続き利用可能 |
| — | [Community Grok CLI](../../docs/grok-cli-integration.md) | 明示的なラップ | `tokenjuice wrap -- <command>` | [自動フックは廃止](../../docs/grok-cli-integration.md) |
| <img width="48" height="48" src="../../docs/logos/continue.png" alt="Continue" /> | [Continue](../../docs/continue-integration.md) | ガイダンス | `tokenjuice install continue` | `.continue/rules/tokenjuice.md` |
| — | [Craft Agents](../../docs/craft-agents-integration.md) | ガイダンス用スキル | `tokenjuice install craft-agents <workspace-dir>` | 選択したワークスペースの `skills/tokenjuice/SKILL.md`。明示的な選択が必要 |
| <img width="48" height="48" src="../../docs/logos/crush.png" alt="Crush" /> | [Crush](../../docs/crush-integration.md) | ガイダンス | `tokenjuice install crush` | `.crush/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cursor.png" alt="Cursor" /> | [Cursor](../../docs/cursor-integration.md) | ツール実行前のラップ | `tokenjuice install cursor` | `~/.cursor/hooks.json` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="Deep Agents Code" /> | [Deep Agents Code](../../docs/deepagents-integration.md) | ガイダンス | `tokenjuice install deepagents` | `.deepagents/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/deepseek-harness.png" alt="DeepSeek Harness" /> | [DeepSeek Harness](../../docs/deepseek-harness-integration.md) | ネイティブプラグイン | `dsh plugin --profile PROFILE add <bundle>` | 同梱の `dist/hosts/deepseek-harness/bundle` を使用。PTC では明示的なラップが必要 |
| — | [DevEco Code](../../docs/deveco-integration.md) | 結果の置き換え | `tokenjuice install deveco` | ネイティブ Bash プラグイン（ベータ版）。リリース版のホストでの受け入れテストは未完了 |
| <img width="48" height="48" src="../../docs/logos/devin.png" alt="Devin for Terminal" /> | [Devin for Terminal](../../docs/devin-integration.md) | ツール実行前のラップ | `tokenjuice install devin` | `.devin/hooks.v1.json` |
| <img width="48" height="48" src="../../docs/logos/docker-agent.png" alt="Docker Agent" /> | [Docker Agent](../../docs/docker-agent-integration.md) | ガイダンス | `tokenjuice install docker-agent` | `.docker-agent/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/dot-agents.png" alt="dot-agents" /> | [dot-agents](../../docs/dot-agents-integration.md) | ガイダンス | `tokenjuice install dot-agents` | `~/.agents/rules/global/rules.mdc`。インストール後またはアンインストール後に `dot-agents sync` を実行 |
| <img width="48" height="48" src="../../docs/logos/doubao-work.png" alt="Doubao Work" /> | [Doubao Work](../../docs/doubao-work-integration.md) | スキルの手動インポート | 同梱の [Doubao Work スキル](../../packaging/skills/doubao-work/tokenjuice/SKILL.md)をインポート | 個人用のファイルまたはフォルダーとしてインポート。ネイティブ実行は未検証 |
| <img width="48" height="48" src="../../docs/logos/droid.png" alt="Droid (Factory CLI)" /> | [Droid (Factory CLI)](../../docs/droid-integration.md) | ツール実行前のラップ | `tokenjuice install droid` | `~/.factory/hooks.json` または旧形式の設定 |
| — | [Empryo / SoulForge](../../docs/empryo-integration.md) | ツール実行前のラップ | `tokenjuice install empryo`（別名：`soulforge`） | `.soulforge/config.json` にプロジェクト用フックを設定。[出力の制限事項](../../docs/empryo-integration.md#native-acceptance-and-limits)をご確認ください。 |
| <img width="48" height="48" src="../../docs/logos/eca.png" alt="ECA" /> | [ECA](../../docs/eca-integration.md) | ガイダンス | `tokenjuice install eca` | `.eca/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/elyra.png" alt="Elyra" /> | [Elyra](../../docs/elyra-integration.md) | ガイダンス | `tokenjuice install elyra` | `.elyra/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/fastmcp.png" alt="FastMCP" /> | [FastMCP](../../docs/framework-integrations.md#fastmcp) | Python ミドルウェア | `pip install 'tokenjuice-integrations[fastmcp]'` | サーバーまたはプロキシに `TokenjuiceMiddleware` を追加。そこを経由する MCP 通信のみが対象 |
| <img width="48" height="48" src="../../docs/logos/firebase-studio.png" alt="Firebase Studio" /> | [Firebase Studio](../../docs/firebase-studio-integration.md) | ガイダンス | `tokenjuice install firebase-studio` | `.idx/airules.md` |
| <img width="48" height="48" src="../../docs/logos/forgecode.png" alt="ForgeCode" /> | [ForgeCode](../../docs/forgecode-integration.md) | ガイダンス | `tokenjuice install forgecode` | `AGENTS.md` |
| — | [fx](../../docs/fx-integration.md) | ガイダンス | `tokenjuice install fx` | プロジェクトの `AGENTS.md`。別のワークスペースを使う場合は `FX_PROJECT_DIR` を設定 |
| <img width="48" height="48" src="../../docs/logos/gemini-cli.png" alt="Gemini CLI" /> | [Gemini CLI](../../docs/gemini-cli-integration.md) | ツール実行前のラップ | `tokenjuice install gemini-cli` | `~/.gemini/settings.json`。`BeforeTool` でコマンドをラップ |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot CLI" /> | [GitHub Copilot CLI](../../docs/copilot-cli-integration.md) | 結果の置き換え | `tokenjuice install copilot-cli` | `$COPILOT_HOME/hooks/tokenjuice-cli.json` にユーザー用フックを設定。Bash の実行が成功した場合のみ結果を処理 |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot coding agent" /> | [GitHub Copilot coding agent](../../docs/copilot-agent-integration.md) | 結果の置き換え | `tokenjuice install copilot-agent` | `.github/hooks/tokenjuice-agent.json` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot SDK" /> | [GitHub Copilot SDK](../../docs/framework-integrations.md#github-copilot-sdk) | SDK の結果処理フック | `createCopilotSdkHooks()` を `tokenjuice/copilot-sdk` からインポート | アプリケーションの `onPostToolUse` フックと組み合わせて使用。Bash の実行が成功した場合の結果のみが対象 |
| <img width="48" height="48" src="../../docs/logos/gitlab-duo.png" alt="GitLab Duo Agent Platform" /> | [GitLab Duo Agent Platform](../../docs/gitlab-duo-integration.md) | ガイダンス | `tokenjuice install gitlab-duo` | `.gitlab/duo/chat-rules.md` |
| <img width="48" height="48" src="../../docs/logos/antigravity.png" alt="Google Antigravity" /> | [Google Antigravity](../../docs/antigravity-integration.md) | ガイダンス | `tokenjuice install antigravity` | `.agents/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/goose.png" alt="Goose" /> | [Goose](../../docs/goose-integration.md) | ガイダンス | `tokenjuice install goose` | `.goosehints` |
| <img width="48" height="48" src="../../docs/logos/gptme.png" alt="gptme" /> | [gptme](../../docs/gptme-integration.md) | ガイダンス | `tokenjuice install gptme` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/greptile.png" alt="Greptile" /> | [Greptile](../../docs/greptile-integration.md) | ガイダンス | `tokenjuice install greptile` | `.greptile/rules.md` |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Bot" /> | [Grok Bot](../../docs/grok-bot-integration.md) | ガイダンス（実験的） | `tokenjuice install grok-bot` | 実験的なローカルルール。[クラウドスキルの利用手順](../../docs/grok-bot-integration.md) |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Build" /> | [Grok Build](../../docs/grok-build-integration.md) | ガイダンス | `tokenjuice install grok-build` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/hermes.png" alt="Hermes" /> | [Hermes](../../docs/framework-integrations.md#hermes) | ネイティブプラグイン | 同梱のバンドルをコピーし、`hermes plugins enable tokenjuice` を実行 | ホスト標準のユーザープラグイン用ディレクトリ。`transform_terminal_output` を使用 |
| <img width="48" height="48" src="../../docs/logos/bob.png" alt="IBM Bob Shell" /> | [IBM Bob Shell](../../docs/bob-integration.md) | ガイダンス | `tokenjuice install bob` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jean2.png" alt="Jean2" /> | [Jean2](../../docs/jean2-integration.md) | ガイダンス | `tokenjuice install jean2` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jetbrains-ai.png" alt="JetBrains AI Assistant" /> | [JetBrains AI Assistant](../../docs/jetbrains-ai-integration.md) | ガイダンス | `tokenjuice install jetbrains-ai` | `.aiassistant/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/jules.png" alt="Jules" /> | [Jules](../../docs/jules-integration.md) | ガイダンス | `tokenjuice install jules` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/junie.png" alt="Junie" /> | [Junie](../../docs/junie-integration.md) | ガイダンス | `tokenjuice install junie` | `.junie/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/kilo.png" alt="Kilo Code" /> | [Kilo Code](../../docs/kilo-integration.md) | ガイダンス | `tokenjuice install kilo` | `kilo.jsonc` または `.kilo/kilo.jsonc` + `.kilo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/kimi-code-cli.png" alt="Kimi Code CLI" /> | [Kimi Code CLI](../../docs/kimi-integration.md) | 明示的なラップ | `tokenjuice wrap -- <command>` | [自動フックは廃止](../../docs/kimi-integration.md) |
| <img width="48" height="48" src="../../docs/logos/kiro.png" alt="Kiro" /> | [Kiro](../../docs/kiro-integration.md) | ガイダンス | `tokenjuice install kiro` | `.kiro/steering/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/knowns.png" alt="Knowns" /> | [Knowns](../../docs/knowns-integration.md) | ガイダンス | `tokenjuice install knowns` | `KNOWNS.md` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="LangChain" /> | [LangChain](../../docs/framework-integrations.md#langchain) | Python ミドルウェア | `pip install 'tokenjuice-integrations[langchain]'` | シェルの実行結果をデコードする関数を明示的に指定して `TokenjuiceMiddleware` を追加 |
| — | [LeanCTL](../../docs/leanctl-integration.md) | ガイダンス | `tokenjuice install leanctl` | `.leanctl/instructions.md` |
| <img width="48" height="48" src="../../docs/logos/localcode.png" alt="LocalCode" /> | [LocalCode](../../docs/localcode-integration.md) | オンデマンドツール（ベータ版） | `tokenjuice install localcode` | `~/.localcode/plugins/tokenjuice/` |
| <img width="48" height="48" src="../../docs/logos/mastra.png" alt="Mastra" /> | [Mastra](../../docs/framework-integrations.md#mastra) | 出力プロセッサー | `createMastraProcessor()` を `tokenjuice/mastra` からインポート | アプリケーション側でデコード用と置き換え用のコールバックを指定し、`outputProcessors` に追加 |
| <img width="48" height="48" src="../../docs/logos/mcp-agent.png" alt="mcp-agent" /> | [mcp-agent](../../docs/mcp-agent-integration.md) | ガイダンス | `tokenjuice install mcp-agent` | `.mcp-agent/agents/tokenjuice.md` |
| — | [miniQ](../../docs/miniq-integration.md) | ガイダンス用スキル | `tokenjuice install miniq` | プロジェクトの `.miniq/skills`。実環境でのスキルの検出と実行は未検証 |
| <img width="48" height="48" src="../../docs/logos/mini-swe-agent.png" alt="mini-SWE-agent" /> | [mini-SWE-agent](../../docs/mini-swe-agent-integration.md) | ガイダンス | `tokenjuice install mini-swe-agent` | `.mini-swe-agent/tokenjuice.yaml` |
| — | [MiniMax Code](../../docs/minimax-code-integration.md) | ネイティブプラグイン / ツール実行前のラップ | 同梱のプラグインを使用中のローカルカタログにコピーし、`mcode plugin enable tokenjuice@local` を実行 | フォアグラウンドの Bash が対象。ホストによるプラグインの読み込みとモデルへの結果の受け渡しは未検証 |
| — | [MiMo Code](../../docs/mimo-code-integration.md) | 結果の置き換え（ベータ版） | `tokenjuice install mimo-code` | `tool.execute.after` が Bash の実行成功時に出力を圧縮し、終了ステータスを保持 |
| <img width="48" height="48" src="../../docs/logos/mistral-vibe.png" alt="Mistral Vibe" /> | [Mistral Vibe](../../docs/mistral-vibe-integration.md) | ガイダンス | `tokenjuice install mistral-vibe` | `AGENTS.md` |
| — | [Muse Code](../../docs/muse-code-integration.md) | ガイダンス | `tokenjuice install muse-code` | プロジェクト用スキルは `.agents/skills/tokenjuice/SKILL.md` に配置。ホストによる自動検出は未確認 |
| <img width="48" height="48" src="../../docs/logos/mux-xum.png" alt="Mux / Xum" /> | [Mux / Xum](../../docs/mux-integration.md) | 明示的なラップ | `tokenjuice wrap -- <command>` | [自動フックは廃止](../../docs/mux-integration.md) |
| — | [nanobot](../../docs/nanobot-integration.md) | ガイダンス | `tokenjuice install nanobot` | `<workspace>/skills/tokenjuice/SKILL.md`。独自のワークスペースを使う場合は `NANOBOT_WORKSPACE` を設定 |
| — | [NovaKit CLI](../../docs/novakit-integration.md) | ガイダンス | `tokenjuice install novakit` | `NOVAKIT.md` |
| — | [Snow CLI](../../docs/snow-cli-integration.md) | 結果の置き換え（ベータ版） | `tokenjuice install snow-cli` | `afterToolCall` がターミナルでのコマンド実行成功時に標準出力を圧縮し、標準エラー出力はそのまま保持 |
| — | [Paimon](../../docs/paimon-integration.md) | ガイダンス用スキル | `tokenjuice install paimon` | ホスト標準のユーザースキル。実環境での受け入れテストは未完了 |
| — | [Mister Morph](../../docs/mister-morph-integration.md) | ガイダンス用スキル | `tokenjuice install mister-morph` | ホスト標準のユーザースキル。実環境での受け入れテストは未完了 |
| — | [Shelley](../../docs/shelley-integration.md) | ガイダンス用スキル | `tokenjuice install shelley` | ホスト標準のユーザースキル。実環境での受け入れテストは未完了 |
| <img width="48" height="48" src="../../docs/logos/ona.png" alt="Ona Agent" /> | [Ona Agent](../../docs/ona-integration.md) | ガイダンス | `tokenjuice install ona` | `.ona/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/open-interpreter.png" alt="Open Interpreter" /> | [Open Interpreter](../../docs/open-interpreter-integration.md) | ガイダンス | `tokenjuice install open-interpreter` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/openwebui.png" alt="Open WebUI" /> | [Open WebUI](../../docs/openwebui-integration.md) | ツールの手動インポート（ベータ版） | `tokenjuice install openwebui` | `.openwebui/tools/tokenjuice_compact.py` を配置し、Workspace Tools でインポート |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="OpenClaw" /> | [OpenClaw](https://docs.openclaw.ai/tools/tokenjuice) | 外部プラグイン | `openclaw plugins install @openclaw/tokenjuice` | `~/.openclaw/openclaw.json`。プラグインを有効にして Gateway を再起動（下記参照） |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V1" /> | [OpenCode V1](../../docs/spec.md#install-doctor-and-uninstall) | 結果の置き換え | `tokenjuice install opencode` | `~/.config/opencode/plugins/tokenjuice.js` |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V2" /> | [OpenCode V2](../../docs/opencode-v2-integration.md) | 結果の置き換え | `tokenjuice install opencode-v2` | フォアグラウンドで実行した `shell` の結果を圧縮します。サーバーが動作するマシンに V2 プラグインをインストールしてください。 |
| — | [oh-my-pi (omp)](../../docs/omp-integration.md) | ネイティブパッケージ拡張機能 | `omp plugin install tokenjuice` | OMP のパッケージ拡張機能を通じて、フォアグラウンドでの Bash 実行が成功した場合に結果を圧縮 |
| — | [OpenHanako / HanaAgent](../../docs/openhanako-integration.md) | 結果処理用ネイティブプラグイン | `dist/hosts/openhanako/bundle/` を Hana のプラグインディレクトリにコピー | Linux 版 app-core で、実行が完了した `exec_command` の結果について検証済みです。デスクトップ版と PTY セッションは未検証です。 |
| <img width="48" height="48" src="../../docs/logos/openhands.png" alt="OpenHands" /> | [OpenHands](../../docs/openhands-integration.md) | 明示的なラップ | `tokenjuice wrap -- <command>` | 手動でラップ。[旧フックの削除手順](../../docs/openhands-integration.md) |
| — | [OmO](../../docs/omo-integration.md) | 結果の置き換え | `tokenjuice install omo` | スタンドアロン版 OmO は最上位の Bash 呼び出しの結果を処理し、ファイルの読み取り内容、未加工の出力、失敗時の結果はそのまま保持 |
| <img width="48" height="48" src="../../docs/logos/pi.png" alt="pi" /> | [pi](../../docs/spec.md#install-doctor-and-uninstall) | 結果の置き換え | `tokenjuice install pi` | `~/.pi/agent/extensions/tokenjuice.js` |
| — | [pi-go](../../docs/pi-go-integration.md) | ガイダンス | `tokenjuice install pi-go` | `.pi/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/plandex.png" alt="Plandex" /> | [Plandex](../../docs/plandex-integration.md) | ガイダンス | `tokenjuice install plandex` | `PLANDEX.tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/qclaw.png" alt="QClaw" /> | [QClaw](../../docs/qclaw-migration.md) | 移行のみ | WorkBuddy の移行ガイドに従って設定 | QClaw 用のフックインストーラーはありません。WorkBuddy の動作は別途検証してください。 |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder (guidance)" /> | [Qoder (guidance)](../../docs/qoder-integration.md) | ガイダンス | `tokenjuice install qoder` | `AGENTS.md`。結果を置き換えるフックには `qoder-cli` を使用 |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder CLI" /> | [Qoder CLI](../../docs/qoder-integration.md) | 結果の置き換え | `tokenjuice install qoder-cli` | ネイティブの `PostToolUse` を使用。下記の Qoder 向けガイダンスとは別の連携方式 |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="QoderWork skills" /> | [QoderWork skills](../../docs/qoderwork-integration.md) | ガイダンス | `tokenjuice install qoderwork` | ガイダンス用スキルは `~/.qoderwork/skills/tokenjuice/SKILL.md` に配置 |
| — | [QwenPaw](../../docs/qwenpaw-integration.md) | ワークスペースのスキルによるガイダンス | [同梱のスキル](../../packaging/skills/qwenpaw/tokenjuice/SKILL.md)を QwenPaw の `--agent-id` を指定してインポート | ワークスペースの明示的な選択が必要。ホスト標準のインポート機能とコマンドの実行は未検証 |
| <img width="48" height="48" src="../../docs/logos/qodo.png" alt="Qodo Code Review" /> | [Qodo Code Review](../../docs/qodo-integration.md) | ガイダンス | `tokenjuice install qodo` | `.pr_agent.toml` |
| <img width="48" height="48" src="../../docs/logos/qwen-code.png" alt="Qwen Code" /> | [Qwen Code](../../docs/qwen-code-integration.md) | ツール実行前のラップ | `tokenjuice install qwen-code` | `.qwen/settings.json` |
| <img width="48" height="48" src="../../docs/logos/qwenwork.png" alt="QwenWork" /> | [QwenWork](../../docs/qwenwork-integration.md) | ガイダンス | `tokenjuice install qwenwork` | ガイダンス用スキルは `~/.qwenwork/skills/tokenjuice/SKILL.md` に配置 |
| <img width="48" height="48" src="../../docs/logos/replit.png" alt="Replit Agent" /> | [Replit Agent](../../docs/replit-integration.md) | ガイダンス | `tokenjuice install replit` | `replit.md` |
| <img width="48" height="48" src="../../docs/logos/roo.png" alt="Roo Code" /> | [Roo Code](../../docs/roo-integration.md) | ガイダンス | `tokenjuice install roo` | `.roo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/rovo.png" alt="Rovo Dev CLI" /> | [Rovo Dev CLI](../../docs/rovo-integration.md) | ガイダンス | `tokenjuice install rovo` | `AGENTS.md` |
| — | [Ruler](../../docs/ruler-integration.md) | ガイダンス | `tokenjuice install ruler` | `.ruler/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/stagewise.png" alt="Stagewise" /> | [Stagewise](../../docs/stagewise-integration.md) | ガイダンス | `tokenjuice install stagewise` | `.stagewise/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/swe-agent.png" alt="SWE-agent" /> | [SWE-agent](../../docs/swe-agent-integration.md) | ガイダンス | `tokenjuice install swe-agent` | `.swe-agent/tokenjuice.yaml` |
| <img width="48" height="48" src="../../docs/logos/t3-code.png" alt="T3 Code" /> | [T3 Code](../../docs/t3-code-integration.md) | プロバイダー連携 | 選択したプロバイダー（Codex、Claude Code、OpenCode のいずれか）を設定 | ツールを実行するマシンにインストール。T3 専用のインストーラーはありません。 |
| <img width="48" height="48" src="../../docs/logos/tabby.png" alt="Tabby" /> | [Tabby](../../docs/tabby-integration.md) | ガイダンス | `tokenjuice install tabby` | `~/.tabby/config.toml` |
| <img width="48" height="48" src="../../docs/logos/tabnine.png" alt="Tabnine CLI" /> | [Tabnine CLI](../../docs/tabnine-integration.md) | ガイダンス | `tokenjuice install tabnine` | `TABNINE.md` |
| <img width="48" height="48" src="../../docs/logos/trae.png" alt="Trae" /> | [Trae](../../docs/trae-integration.md) | ガイダンス | `tokenjuice install trae` | `.trae/rules/project_rules.md` |
| — | [Tuanjie Codely CLI](../../docs/codely-cli-integration.md) | ツール実行前のラップ | `tokenjuice install codely-cli` | `~/.codely-cli/settings.json`。ベータ版。単発実行時にはポリシーによる制限があります。モデルへの結果の受け渡しと Cowork デスクトップ版は未検証 |
| <img width="48" height="48" src="../../docs/logos/uipath.png" alt="UiPath for Coding Agents" /> | [UiPath for Coding Agents](../../docs/uipath-integration.md) | ガイダンス | `tokenjuice install uipath` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="VS Code Copilot Chat (Local)" /> | [VS Code Copilot Chat (Local)](../../docs/vscode-copilot-integration.md) | ツール実行前のラップ | `tokenjuice install vscode-copilot` | `~/.copilot/hooks/tokenjuice-vscode.json` |
| <img width="48" height="48" src="../../docs/logos/warp.png" alt="Warp" /> | [Warp](../../docs/warp-integration.md) | ガイダンス | `tokenjuice install warp` | `AGENTS.md` / `WARP.md` |
| <img width="48" height="48" src="../../docs/logos/windsurf.png" alt="Windsurf" /> | [Windsurf](../../docs/windsurf-integration.md) | ガイダンス | `tokenjuice install windsurf` | `.windsurf/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/workbuddy.png" alt="WorkBuddy" /> | [WorkBuddy](../../docs/workbuddy-integration.md) | スキルの手動インポート | 同梱の [WorkBuddy スキル](../../packaging/skills/workbuddy/tokenjuice/SKILL.md)をインポート | デスクトップ版でのインポートと実行は未検証。CodeBuddy CLI とは別の連携方式 |
| <img width="48" height="48" src="../../docs/logos/zed.png" alt="Zed" /> | [Zed](../../docs/zed-integration.md) | ガイダンス | `tokenjuice install zed` | `.rules` |
| <img width="48" height="48" src="../../docs/logos/zencoder.png" alt="Zencoder" /> | [Zencoder](../../docs/zencoder-integration.md) | ガイダンス | `tokenjuice install zencoder` | `.zencoder/rules/tokenjuice.md` |

ロゴには、ライトテーマとダークテーマの両方に対応するよう余白を設けたタイル画像をローカルに保存して使用しています。ダッシュは、確認済みのプロジェクトロゴがないことを示します。詳しくは[ロゴの出典と掲載基準](../../docs/logos/README.md)をご覧ください。

### インストール時の注意事項

たとえば、Claude Code ではツールの実行前にコマンドをラップします。

```bash
tokenjuice install claude-code
tokenjuice doctor claude-code
```

各ホストのガイドに従って、ホストを再起動するか、新しいセッションを開始してください。
doctor のチェックに合格しても、確認できるのは tokenjuice が管理する設定だけです。ホストがその設定を読み込み、圧縮した出力をモデルに渡したことまでは保証されません。
tokenjuice が管理する連携設定を削除するには、`tokenjuice uninstall claude-code` を実行してください。

OpenClaw では外部プラグイン `@openclaw/tokenjuice` を使用します。

```bash
openclaw plugins install @openclaw/tokenjuice
openclaw config set plugins.entries.tokenjuice.enabled true
openclaw gateway restart
```

お使いの OpenClaw のバージョンに合ったプラグインを選んでください。ホストとの互換性については、[OpenClaw ガイド](https://docs.openclaw.ai/tools/tokenjuice)をご覧ください。

OpenClaw アダプターが圧縮するのはシェルの実行結果です。Code Mode で実行した JavaScript の結果は圧縮しません。
`code` を含む Code Mode の入力は、OpenClaw が同じ JavaScript を
別名である `command` にも指定した場合でも、そのまま渡されます。一方、`command` に
実際のシェルコマンドを指定した場合は、従来どおり出力を圧縮し、内容の確認に使う出力は保護します。

## コマンド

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

`reduce` は既存のテキストを圧縮します。`wrap` はコマンドを実行し、取得した出力を圧縮します。
`reduce-json` は、アダプターがプログラムから利用するための通信プロトコルを提供します。
オプション、JSON エンベロープ、ルール、保存時の動作については、[仕様](../../docs/spec.md)をご覧ください。

## 出力と保存

ホスト連携では、ファイルから読み取った内容はそのまま保持し、圧縮対象の出力には各連携のドキュメントに記載された圧縮ポリシーを適用します。
`--keep-failures` を指定すると、コマンドが失敗した場合に、取得上限の範囲内で標準出力、標準エラー出力、終了ステータスをそのまま保持できます。
ツール実行前にコマンドを自動でラップする場合、このオプションは有効になります。

`--raw` またはその別名 `--full` を指定すると、出力を圧縮しません。ただし、取得上限（デフォルトは `4mb`）は引き続き適用されます。
より多くの出力を取得するには、`--max-capture-bytes` の値を大きくしてください。

未加工の出力をアーティファクトとして保存するには、`--store` を明示的に指定します。
例外は Pi 拡張機能です。出力を書き換えるたびに元のバイト列を保存するため、`tokenjuice cat <artifact-id>` で取り出せます。
アーティファクトの保存先ディレクトリは `TOKENJUICE_ARTIFACT_DIR` で指定できます。

統計情報には、サイズに上限を設けたメタデータセグメントを使用します。`tokenjuice stats --limit 1000` は、集計対象が一部に限られることを示し、次のページを取得するためのカーソルを返します。
メタデータとフックのデバッグ用テレメトリーの書き込みを無効にするには、`TOKENJUICE_STATS=off` を設定するか、`--no-stats` を指定してください。

ルールは、組み込みルール、`~/.config/tokenjuice/rules`、`.tokenjuice/rules` の順に読み込まれます。
同じ ID のルールがある場合、後から読み込んだルールが優先されます。[Lean、TLA+、開発ツール向けの組み込みチェック](../../docs/rules.md#built-in-checks-and-proof-tools)を利用するか、
[独自のルールを作成](../../docs/rules.md#shape)できます。

## ドキュメント

- [ドキュメント一覧](../../docs/README.md) — すべての連携ガイドとリファレンス
- [ハーネスとフレームワークの一覧](#ハーネスとフレームワークの一覧) — セットアップ方法と設定場所
- [サポートと検証](../../docs/adapter-support-matrix.md) — 検証の根拠と受け入れテストの制約
- [仕様](../../docs/spec.md) — CLI、アダプターのプロトコル、出力の圧縮と保存
- [コントリビューションガイド](../../CONTRIBUTING.md) — 開発と検証
- [セキュリティ](../../SECURITY.md) — 脆弱性を非公開で報告する方法

💙 開発者：[Vincent Koc](https://github.com/vincentkoc)
