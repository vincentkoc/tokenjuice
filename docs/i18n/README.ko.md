<img src="../../docs/tokenjuice.jpg" alt="tokenjuice 배너"/>

# tokenjuice 🧃

터미널을 자주 사용하는 에이전트 워크플로를 위한 경량 출력 압축 도구입니다.

[![npm](https://img.shields.io/npm/v/tokenjuice)](https://www.npmjs.com/package/tokenjuice)
[![지속적 통합](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/vincentkoc/tokenjuice/actions/workflows/ci.yml)
[![MIT 라이선스](https://img.shields.io/github/license/vincentkoc/tokenjuice)](https://github.com/vincentkoc/tokenjuice/blob/main/LICENSE)
[![후원하기](https://img.shields.io/badge/Sponsor-30363D?logo=githubsponsors&logoColor=EA4AAA)](https://github.com/sponsors/vincentkoc)

[English](https://github.com/vincentkoc/tokenjuice/blob/main/README.md) · [简体中文](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.zh-CN.md) · [日本語](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ja.md) · **한국어** · [Español](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.es.md) · [Français](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.fr.md) · [Deutsch](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.de.md) · [Русский](https://github.com/vincentkoc/tokenjuice/blob/main/docs/i18n/README.ru.md)

tokenjuice는 출력이 많은 명령을 실행하고 결과를 압축해 에이전트에 전달합니다. 같은 출력은 항상 같은 결과로 압축됩니다.
JSON 규칙으로 목록, 테스트 결과, 빌드 로그 등 다양한 터미널 출력을 요약합니다.
CLI와 호스트 통합 기능은 같은 코어를 사용합니다.

## 설치

**Node.js 22 이상**이 필요합니다.

```bash
npm install -g tokenjuice
tokenjuice --version
tokenjuice wrap -- git status
```

다른 패키지 관리자를 사용하는 경우:

```bash
pnpm add -g tokenjuice
yarn global add tokenjuice
```

Homebrew를 사용하는 경우:

```bash
brew tap vincentkoc/tap
brew install tokenjuice
```

릴리스 아티팩트와 Linux 패키지는 [배포 문서](../../docs/distribution.md)를 참조하세요.

## 호스트 통합

아래 목록에는 CLI 및 편집기용 하네스, 데스크톱 클라이언트, 지침 형식, 프레임워크 어댑터가 포함되어 있습니다.
각 이름을 클릭하면 해당 설정 가이드가 열립니다. **도구 실행 전 래핑**은 실행 전에 명령을 다시 작성하고, **결과 대체**는 캡처한 출력을 압축합니다. **지침 제공**은 에이전트에 `tokenjuice wrap` 호출을 요청하는 방식으로, 자동으로 적용되지는 않습니다.
수동으로 가져와야 하는 항목, 지원이 종료된 훅, 실험적 통합 방식은 별도로 표시했습니다.

테스트한 버전과 알려진 제약 사항은 [지원 현황표](../../docs/adapter-support-matrix.md)에서 확인하세요. [검증 목록](../../docs/verification-inventory.md)에는 설치 프로그램이 지원하는 모든 대상과 별칭이 나와 있습니다.
doctor 검사에 통과해도 tokenjuice가 관리하는 설정이 올바르다는 점만 확인됩니다. 호스트가 설정을 불러왔는지, 모델에 어떤 출력이 전달됐는지는 확인되지 않습니다.

### 하네스 및 프레임워크 목록

| 로고 | 하네스 / 클라이언트 / 프레임워크 | 통합 방식 | 설정 방법 | 설정 위치 / 제약 사항 |
| --- | --- | --- | --- | --- |
| <img width="48" height="48" src="../../docs/logos/adal.png" alt="AdaL CLI" /> | [AdaL CLI](../../docs/adal-integration.md) | 지침 제공 | `tokenjuice install adal` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/aether.png" alt="Aether" /> | [Aether](../../docs/aether-integration.md) | 지침 제공 | `tokenjuice install aether` | `.aether/tokenjuice.md` / `.aether/settings.json` |
| <img width="48" height="48" src="../../docs/logos/agent-layer.png" alt="Agent Layer" /> | [Agent Layer](../../docs/agent-layer-integration.md) | 지침 제공 | `tokenjuice install agent-layer` | `.agent-layer/instructions/tokenjuice.md`; 설치 또는 제거 후 `al sync` 실행 |
| — | [AgentInit](../../docs/agentinit-integration.md) | 지침 제공 | `tokenjuice install agentinit` | `AGENTS.md`; 설치 또는 제거 후 `agentinit sync` 실행 |
| <img width="48" height="48" src="../../docs/logos/agentlink.png" alt="Agentlink" /> | [Agentlink](../../docs/agentlink-integration.md) | 지침 제공 | `tokenjuice install agentlink` | `AGENTS.md`; 설치 또는 제거 후 `agentlink sync` 실행 |
| <img width="48" height="48" src="../../docs/logos/agentloom.png" alt="Agentloom" /> | [Agentloom](../../docs/agentloom-integration.md) | 지침 제공 | `tokenjuice install agentloom` | `.agents/rules/tokenjuice-agentloom.md`; 설치 또는 제거 후 `agentloom sync` 실행 |
| <img width="48" height="48" src="../../docs/logos/agents-cli.png" alt="agents-cli" /> | [agents-cli](../../docs/agents-cli-integration.md) | 지침 제공 | `tokenjuice install agents-cli` | `~/.agents/memory/AGENTS.md`; 설치 또는 제거 후 `agents sync` 실행 |
| <img width="48" height="48" src="../../docs/logos/agentsge.png" alt="agents.ge" /> | [agents.ge](../../docs/agentsge-integration.md) | 지침 제공 | `tokenjuice install agentsge` | `.agents/rules/tokenjuice-agentsge.md` |
| <img width="48" height="48" src="../../docs/logos/agents-md.png" alt="AGENTS.md" /> | [AGENTS.md](../../docs/agents-md-integration.md) | 지침 제공 | `tokenjuice install agents-md` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/agentsmesh.png" alt="AgentsMesh" /> | [AgentsMesh](../../docs/agentsmesh-integration.md) | 지침 제공 | `tokenjuice install agentsmesh` | `.agentsmesh/rules/tokenjuice.md`; 설치 또는 제거 후 `agentsmesh generate` 실행 |
| — | [AI Memory Protocol](../../docs/ai-memory-protocol-integration.md) | 지침 제공 | `tokenjuice install ai-memory-protocol` | `.memories/memory/preferences.rst` |
| — | [ZCode](../../docs/zcode-integration.md) | 도구 실행 전 래핑 | `tokenjuice install zcode` | 사용자 설정 `~/.zcode/cli/config.json`; 네이티브 에이전트 테스트 픽스처 |
| <img width="48" height="48" src="../../docs/logos/aictl.png" alt="aictl" /> | [aictl](../../docs/aictl-integration.md) | 지침 제공 | `tokenjuice install aictl` | `AICTL.md` |
| <img width="48" height="48" src="../../docs/logos/aider.png" alt="Aider" /> | [Aider](../../docs/aider-integration.md) | 지침 제공 | `tokenjuice install aider` | `CONVENTIONS.tokenjuice.md` |
| — | [Alma](../../docs/alma-integration.md) | 도구 실행 전에 작동하는 네이티브 플러그인 | `dist/hosts/alma/bundle/`을 Alma의 플러그인 디렉터리에 복사 | 포그라운드 Bash 명령을 래핑합니다. 권한은 Alma가 관리합니다. Linux용 Alma Server에서 테스트했습니다. |
| <img width="48" height="48" src="../../docs/logos/amazon-q.png" alt="Amazon Q Developer CLI / Kiro compatibility" /> | [Amazon Q Developer CLI / Kiro compatibility](../../docs/amazon-q-integration.md) | 지침 제공 | `tokenjuice install amazon-q` | `.amazonq/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/amp.png" alt="Amp" /> | [Amp](../../docs/amp-integration.md) | 지침 제공 | `tokenjuice install amp` | `AGENTS.md` / `AGENT.md` / `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/ante.png" alt="Antigma Ante" /> | [Antigma Ante](../../docs/ante-integration.md) | 지침 제공 | `tokenjuice install ante` | 프로젝트의 `AGENTS.md` 또는 `CLAUDE.md` |
| <img width="48" height="48" src="../../docs/logos/anywhere-agents.png" alt="anywhere-agents" /> | [anywhere-agents](../../docs/anywhere-agents-integration.md) | 지침 제공 | `tokenjuice install anywhere-agents` | `AGENTS.local.md`; 설치 또는 제거 후 `anywhere-agents` 실행 |
| — | [AtomCode](../../docs/atomcode-integration.md) | 지침 제공 스킬 | `tokenjuice install atomcode` | 프로젝트의 `.atomcode/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/augment.png" alt="Augment" /> | [Augment](../../docs/augment-integration.md) | 지침 제공 | `tokenjuice install augment` | `.augment/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/autoclaw.png" alt="AutoClaw" /> | [AutoClaw](../../docs/autoclaw-integration.md) | 스킬 수동 설정 | [워크플로](../../packaging/skills/autoclaw/tokenjuice-instructions.md)에 따라 사용자 지정 스킬 생성 | 새 대화에서 스킬 선택 필요; 실행은 검증되지 않음 |
| <img width="48" height="48" src="../../docs/logos/avante.png" alt="Avante.nvim" /> | [Avante.nvim](../../docs/avante-integration.md) | 지침 제공 | `tokenjuice install avante` | `avante.md` |
| <img width="48" height="48" src="../../docs/logos/baz.png" alt="Baz" /> | [Baz](../../docs/baz-integration.md) | 지침 제공 | `tokenjuice install baz` | `.baz/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/bito.png" alt="Bito" /> | [Bito](../../docs/bito-integration.md) | 지침 제공 | `tokenjuice install bito` | `.bito.yaml` / `.bito/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/blackbox.png" alt="Blackbox CLI" /> | [Blackbox CLI](../../docs/blackbox-integration.md) | 지침 제공 | `tokenjuice install blackbox` | `.blackbox/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/blocks.png" alt="Blocks" /> | [Blocks](../../docs/blocks-integration.md) | 지침 제공 | `tokenjuice install blocks` | `.agents/skills/tokenjuice-blocks/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/builder.png" alt="Builder" /> | [Builder](../../docs/builder-integration.md) | 지침 제공 | `tokenjuice install builder` | `.builder/rules/tokenjuice.mdc` |
| <img width="48" height="48" src="../../docs/logos/charlie.png" alt="Charlie" /> | [Charlie](../../docs/charlie-integration.md) | 지침 제공 | `tokenjuice install charlie` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/claude-code.png" alt="Claude Code" /> | [Claude Code](../../docs/spec.md#install-doctor-and-uninstall) | 도구 실행 전 래핑 | `tokenjuice install claude-code` | `~/.claude/settings.json` |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="Clawdbot" /> | [Clawdbot](../../docs/clawdbot-integration.md) | 지침 제공 | `tokenjuice install clawdbot` | `skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cline.png" alt="Cline" /> | [Cline](../../docs/cline-integration.md) | 도구 실행 전 래핑 | `tokenjuice install cline` | 신뢰할 수 있는 작업 공간에서 `~/.cline/hooks/PreToolUse`가 `run_commands`를 래핑 |
| <img width="48" height="48" src="../../docs/logos/codeant.png" alt="CodeAnt" /> | [CodeAnt](../../docs/codeant-integration.md) | 지침 제공 | `tokenjuice install codeant` | `.codeant/instructions.json` |
| <img width="48" height="48" src="../../docs/logos/codebuddy.png" alt="CodeBuddy" /> | [CodeBuddy](../../docs/codebuddy-integration.md) | 도구 실행 전 래핑 | `tokenjuice install codebuddy` | `~/.codebuddy/settings.json` |
| <img width="48" height="48" src="../../docs/logos/codebuff.png" alt="Codebuff" /> | [Codebuff](../../docs/codebuff-integration.md) | 지침 제공 | `tokenjuice install codebuff` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/codegen.png" alt="Codegen" /> | [Codegen](../../docs/codegen-integration.md) | 지침 제공 | `tokenjuice install codegen` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/coder-agents.png" alt="Coder Agents" /> | [Coder Agents](../../docs/coder-agents-integration.md) | 지침 제공 | `tokenjuice install coder-agents` | `.agents/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/coderabbit.png" alt="CodeRabbit" /> | [CodeRabbit](../../docs/coderabbit-integration.md) | 지침 제공 | `tokenjuice install coderabbit` | `.coderabbit.yaml` |
| <img width="48" height="48" src="../../docs/logos/codex-cli.png" alt="Codex CLI" /> | [Codex CLI](../../docs/codex-integration.md) | 명시적 래핑 | `tokenjuice wrap -- <command>` | Codex가 종료 상태를 제공하지 않으면 훅은 출력을 그대로 유지합니다. 출력을 압축하려면 명령을 명시적으로 래핑하세요. |
| <img width="48" height="48" src="../../docs/logos/command-code.png" alt="Command Code" /> | [Command Code](../../docs/command-code-integration.md) | 명시적 래핑 | `tokenjuice wrap -- <command>` | 결과를 덧붙이는 훅은 지원 종료; 기존 훅을 지정된 범위에서만 제거하는 기능은 계속 사용 가능 |
| — | [Community Grok CLI](../../docs/grok-cli-integration.md) | 명시적 래핑 | `tokenjuice wrap -- <command>` | [자동 훅 지원 종료](../../docs/grok-cli-integration.md) |
| <img width="48" height="48" src="../../docs/logos/continue.png" alt="Continue" /> | [Continue](../../docs/continue-integration.md) | 지침 제공 | `tokenjuice install continue` | `.continue/rules/tokenjuice.md` |
| — | [Craft Agents](../../docs/craft-agents-integration.md) | 지침 제공 스킬 | `tokenjuice install craft-agents <workspace-dir>` | 선택한 작업 공간의 `skills/tokenjuice/SKILL.md`; 스킬을 명시적으로 선택해야 함 |
| <img width="48" height="48" src="../../docs/logos/crush.png" alt="Crush" /> | [Crush](../../docs/crush-integration.md) | 지침 제공 | `tokenjuice install crush` | `.crush/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/cursor.png" alt="Cursor" /> | [Cursor](../../docs/cursor-integration.md) | 도구 실행 전 래핑 | `tokenjuice install cursor` | `~/.cursor/hooks.json` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="Deep Agents Code" /> | [Deep Agents Code](../../docs/deepagents-integration.md) | 지침 제공 | `tokenjuice install deepagents` | `.deepagents/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/deepseek-harness.png" alt="DeepSeek Harness" /> | [DeepSeek Harness](../../docs/deepseek-harness-integration.md) | 네이티브 플러그인 | `dsh plugin --profile PROFILE add <bundle>` | 패키지에 포함된 `dist/hosts/deepseek-harness/bundle` 사용; PTC에서는 명시적 래핑 필요 |
| — | [DevEco Code](../../docs/deveco-integration.md) | 결과 대체 | `tokenjuice install deveco` | 네이티브 Bash 플러그인(베타); 배포 버전의 호스트에서 검증 대기 중 |
| <img width="48" height="48" src="../../docs/logos/devin.png" alt="Devin for Terminal" /> | [Devin for Terminal](../../docs/devin-integration.md) | 도구 실행 전 래핑 | `tokenjuice install devin` | `.devin/hooks.v1.json` |
| <img width="48" height="48" src="../../docs/logos/docker-agent.png" alt="Docker Agent" /> | [Docker Agent](../../docs/docker-agent-integration.md) | 지침 제공 | `tokenjuice install docker-agent` | `.docker-agent/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/dot-agents.png" alt="dot-agents" /> | [dot-agents](../../docs/dot-agents-integration.md) | 지침 제공 | `tokenjuice install dot-agents` | `~/.agents/rules/global/rules.mdc`; 설치 또는 제거 후 `dot-agents sync` 실행 |
| <img width="48" height="48" src="../../docs/logos/doubao-work.png" alt="Doubao Work" /> | [Doubao Work](../../docs/doubao-work-integration.md) | 스킬 수동 가져오기 | 패키지에 포함된 [Doubao Work 스킬](../../packaging/skills/doubao-work/tokenjuice/SKILL.md) 가져오기 | 개인 파일 또는 폴더로 가져오기; 네이티브 실행은 검증되지 않음 |
| <img width="48" height="48" src="../../docs/logos/droid.png" alt="Droid (Factory CLI)" /> | [Droid (Factory CLI)](../../docs/droid-integration.md) | 도구 실행 전 래핑 | `tokenjuice install droid` | `~/.factory/hooks.json` 또는 이전 버전 설정 |
| — | [Empryo / SoulForge](../../docs/empryo-integration.md) | 도구 실행 전 래핑 | `tokenjuice install empryo` (별칭: `soulforge`) | `.soulforge/config.json`에 프로젝트 훅을 설정합니다. [출력 제한](../../docs/empryo-integration.md#native-acceptance-and-limits)을 확인하세요. |
| <img width="48" height="48" src="../../docs/logos/eca.png" alt="ECA" /> | [ECA](../../docs/eca-integration.md) | 지침 제공 | `tokenjuice install eca` | `.eca/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/elyra.png" alt="Elyra" /> | [Elyra](../../docs/elyra-integration.md) | 지침 제공 | `tokenjuice install elyra` | `.elyra/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/fastmcp.png" alt="FastMCP" /> | [FastMCP](../../docs/framework-integrations.md#fastmcp) | Python 미들웨어 | `pip install 'tokenjuice-integrations[fastmcp]'` | 서버 또는 프록시에 `TokenjuiceMiddleware` 추가; 해당 경로를 통과하는 MCP 트래픽에만 적용 |
| <img width="48" height="48" src="../../docs/logos/firebase-studio.png" alt="Firebase Studio" /> | [Firebase Studio](../../docs/firebase-studio-integration.md) | 지침 제공 | `tokenjuice install firebase-studio` | `.idx/airules.md` |
| <img width="48" height="48" src="../../docs/logos/forgecode.png" alt="ForgeCode" /> | [ForgeCode](../../docs/forgecode-integration.md) | 지침 제공 | `tokenjuice install forgecode` | `AGENTS.md` |
| — | [fx](../../docs/fx-integration.md) | 지침 제공 | `tokenjuice install fx` | 프로젝트의 `AGENTS.md`; 다른 작업 공간을 사용하려면 `FX_PROJECT_DIR` 설정 |
| <img width="48" height="48" src="../../docs/logos/gemini-cli.png" alt="Gemini CLI" /> | [Gemini CLI](../../docs/gemini-cli-integration.md) | 도구 실행 전 래핑 | `tokenjuice install gemini-cli` | `~/.gemini/settings.json`; `BeforeTool`에서 명령 래핑 |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot CLI" /> | [GitHub Copilot CLI](../../docs/copilot-cli-integration.md) | 결과 대체 | `tokenjuice install copilot-cli` | `$COPILOT_HOME/hooks/tokenjuice-cli.json`의 사용자 훅; 성공한 Bash 명령의 결과에만 적용 |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot coding agent" /> | [GitHub Copilot coding agent](../../docs/copilot-agent-integration.md) | 결과 대체 | `tokenjuice install copilot-agent` | `.github/hooks/tokenjuice-agent.json` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="GitHub Copilot SDK" /> | [GitHub Copilot SDK](../../docs/framework-integrations.md#github-copilot-sdk) | SDK 결과 훅 | `createCopilotSdkHooks()` 사용(모듈: `tokenjuice/copilot-sdk`) | 애플리케이션의 `onPostToolUse` 훅과 함께 사용; 성공한 Bash 명령의 결과에만 적용 |
| <img width="48" height="48" src="../../docs/logos/gitlab-duo.png" alt="GitLab Duo Agent Platform" /> | [GitLab Duo Agent Platform](../../docs/gitlab-duo-integration.md) | 지침 제공 | `tokenjuice install gitlab-duo` | `.gitlab/duo/chat-rules.md` |
| <img width="48" height="48" src="../../docs/logos/antigravity.png" alt="Google Antigravity" /> | [Google Antigravity](../../docs/antigravity-integration.md) | 지침 제공 | `tokenjuice install antigravity` | `.agents/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/goose.png" alt="Goose" /> | [Goose](../../docs/goose-integration.md) | 지침 제공 | `tokenjuice install goose` | `.goosehints` |
| <img width="48" height="48" src="../../docs/logos/gptme.png" alt="gptme" /> | [gptme](../../docs/gptme-integration.md) | 지침 제공 | `tokenjuice install gptme` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/greptile.png" alt="Greptile" /> | [Greptile](../../docs/greptile-integration.md) | 지침 제공 | `tokenjuice install greptile` | `.greptile/rules.md` |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Bot" /> | [Grok Bot](../../docs/grok-bot-integration.md) | 실험적 지침 제공 | `tokenjuice install grok-bot` | 실험적 로컬 규칙; [클라우드 스킬 워크플로](../../docs/grok-bot-integration.md) |
| <img width="48" height="48" src="../../docs/logos/grok-bot.png" alt="Grok Build" /> | [Grok Build](../../docs/grok-build-integration.md) | 지침 제공 | `tokenjuice install grok-build` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/hermes.png" alt="Hermes" /> | [Hermes](../../docs/framework-integrations.md#hermes) | 네이티브 플러그인 | 패키지에 포함된 번들을 복사한 후 `hermes plugins enable tokenjuice` 실행 | 네이티브 사용자 플러그인 디렉터리; `transform_terminal_output` |
| <img width="48" height="48" src="../../docs/logos/bob.png" alt="IBM Bob Shell" /> | [IBM Bob Shell](../../docs/bob-integration.md) | 지침 제공 | `tokenjuice install bob` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jean2.png" alt="Jean2" /> | [Jean2](../../docs/jean2-integration.md) | 지침 제공 | `tokenjuice install jean2` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/jetbrains-ai.png" alt="JetBrains AI Assistant" /> | [JetBrains AI Assistant](../../docs/jetbrains-ai-integration.md) | 지침 제공 | `tokenjuice install jetbrains-ai` | `.aiassistant/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/jules.png" alt="Jules" /> | [Jules](../../docs/jules-integration.md) | 지침 제공 | `tokenjuice install jules` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/junie.png" alt="Junie" /> | [Junie](../../docs/junie-integration.md) | 지침 제공 | `tokenjuice install junie` | `.junie/AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/kilo.png" alt="Kilo Code" /> | [Kilo Code](../../docs/kilo-integration.md) | 지침 제공 | `tokenjuice install kilo` | `kilo.jsonc` 또는 `.kilo/kilo.jsonc` + `.kilo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/kimi-code-cli.png" alt="Kimi Code CLI" /> | [Kimi Code CLI](../../docs/kimi-integration.md) | 명시적 래핑 | `tokenjuice wrap -- <command>` | [자동 훅 지원 종료](../../docs/kimi-integration.md) |
| <img width="48" height="48" src="../../docs/logos/kiro.png" alt="Kiro" /> | [Kiro](../../docs/kiro-integration.md) | 지침 제공 | `tokenjuice install kiro` | `.kiro/steering/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/knowns.png" alt="Knowns" /> | [Knowns](../../docs/knowns-integration.md) | 지침 제공 | `tokenjuice install knowns` | `KNOWNS.md` |
| <img width="48" height="48" src="../../docs/logos/deepagents.png" alt="LangChain" /> | [LangChain](../../docs/framework-integrations.md#langchain) | Python 미들웨어 | `pip install 'tokenjuice-integrations[langchain]'` | 셸 결과 디코더를 명시적으로 지정해 `TokenjuiceMiddleware` 추가 |
| — | [LeanCTL](../../docs/leanctl-integration.md) | 지침 제공 | `tokenjuice install leanctl` | `.leanctl/instructions.md` |
| <img width="48" height="48" src="../../docs/logos/localcode.png" alt="LocalCode" /> | [LocalCode](../../docs/localcode-integration.md) | 필요할 때 호출하는 도구(베타) | `tokenjuice install localcode` | `~/.localcode/plugins/tokenjuice/` |
| <img width="48" height="48" src="../../docs/logos/mastra.png" alt="Mastra" /> | [Mastra](../../docs/framework-integrations.md#mastra) | 출력 처리기 | `createMastraProcessor()` 사용(모듈: `tokenjuice/mastra`) | 애플리케이션의 디코딩 및 결과 대체 콜백과 함께 `outputProcessors`에 추가 |
| <img width="48" height="48" src="../../docs/logos/mcp-agent.png" alt="mcp-agent" /> | [mcp-agent](../../docs/mcp-agent-integration.md) | 지침 제공 | `tokenjuice install mcp-agent` | `.mcp-agent/agents/tokenjuice.md` |
| — | [miniQ](../../docs/miniq-integration.md) | 지침 제공 스킬 | `tokenjuice install miniq` | 프로젝트의 `.miniq/skills`; 실제 환경에서 스킬 검색 및 실행은 검증되지 않음 |
| <img width="48" height="48" src="../../docs/logos/mini-swe-agent.png" alt="mini-SWE-agent" /> | [mini-SWE-agent](../../docs/mini-swe-agent-integration.md) | 지침 제공 | `tokenjuice install mini-swe-agent` | `.mini-swe-agent/tokenjuice.yaml` |
| — | [MiniMax Code](../../docs/minimax-code-integration.md) | 네이티브 플러그인 / 도구 실행 전 래핑 | 패키지에 포함된 플러그인을 현재 사용 중인 로컬 카탈로그에 복사한 후 `mcode plugin enable tokenjuice@local` 실행 | 포그라운드 Bash 대상; 호스트의 네이티브 플러그인 로드 및 모델로의 결과 전달은 검증되지 않음 |
| — | [MiMo Code](../../docs/mimo-code-integration.md) | 결과 대체(베타) | `tokenjuice install mimo-code` | `tool.execute.after`가 성공한 Bash 명령의 출력을 압축하고 종료 상태를 보존 |
| <img width="48" height="48" src="../../docs/logos/mistral-vibe.png" alt="Mistral Vibe" /> | [Mistral Vibe](../../docs/mistral-vibe-integration.md) | 지침 제공 | `tokenjuice install mistral-vibe` | `AGENTS.md` |
| — | [Muse Code](../../docs/muse-code-integration.md) | 지침 제공 | `tokenjuice install muse-code` | `.agents/skills/tokenjuice/SKILL.md`의 프로젝트 스킬; 호스트의 기본 스킬 검색 기능은 검증 대기 중 |
| <img width="48" height="48" src="../../docs/logos/mux-xum.png" alt="Mux / Xum" /> | [Mux / Xum](../../docs/mux-integration.md) | 명시적 래핑 | `tokenjuice wrap -- <command>` | [자동 훅 지원 종료](../../docs/mux-integration.md) |
| — | [nanobot](../../docs/nanobot-integration.md) | 지침 제공 | `tokenjuice install nanobot` | `<workspace>/skills/tokenjuice/SKILL.md`; 사용자 지정 작업 공간을 사용하려면 `NANOBOT_WORKSPACE` 설정 |
| — | [NovaKit CLI](../../docs/novakit-integration.md) | 지침 제공 | `tokenjuice install novakit` | `NOVAKIT.md` |
| — | [Snow CLI](../../docs/snow-cli-integration.md) | 결과 대체(베타) | `tokenjuice install snow-cli` | `afterToolCall`이 성공한 터미널 명령의 표준 출력(stdout)을 압축하고 표준 오류(stderr)는 그대로 유지 |
| — | [Paimon](../../docs/paimon-integration.md) | 지침 제공 스킬 | `tokenjuice install paimon` | 네이티브 사용자 스킬; 실제 환경에서의 검증 대기 중 |
| — | [Mister Morph](../../docs/mister-morph-integration.md) | 지침 제공 스킬 | `tokenjuice install mister-morph` | 네이티브 사용자 스킬; 실제 환경에서의 검증 대기 중 |
| — | [Shelley](../../docs/shelley-integration.md) | 지침 제공 스킬 | `tokenjuice install shelley` | 네이티브 사용자 스킬; 실제 환경에서의 검증 대기 중 |
| <img width="48" height="48" src="../../docs/logos/ona.png" alt="Ona Agent" /> | [Ona Agent](../../docs/ona-integration.md) | 지침 제공 | `tokenjuice install ona` | `.ona/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/open-interpreter.png" alt="Open Interpreter" /> | [Open Interpreter](../../docs/open-interpreter-integration.md) | 지침 제공 | `tokenjuice install open-interpreter` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/openwebui.png" alt="Open WebUI" /> | [Open WebUI](../../docs/openwebui-integration.md) | 도구 수동 가져오기(베타) | `tokenjuice install openwebui` | `.openwebui/tools/tokenjuice_compact.py` 준비 후 Workspace Tools에서 가져오기 |
| <img width="48" height="48" src="../../docs/logos/clawdbot.png" alt="OpenClaw" /> | [OpenClaw](https://docs.openclaw.ai/tools/tokenjuice) | 외부 플러그인 | `openclaw plugins install @openclaw/tokenjuice` | `~/.openclaw/openclaw.json`; 플러그인 활성화 후 Gateway 재시작(아래 참조) |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V1" /> | [OpenCode V1](../../docs/spec.md#install-doctor-and-uninstall) | 결과 대체 | `tokenjuice install opencode` | `~/.config/opencode/plugins/tokenjuice.js` |
| <img width="48" height="48" src="../../docs/logos/opencode.png" alt="OpenCode V2" /> | [OpenCode V2](../../docs/opencode-v2-integration.md) | 결과 대체 | `tokenjuice install opencode-v2` | 포그라운드에서 실행한 `shell`의 결과를 압축합니다. 서버가 실행되는 컴퓨터에 V2 플러그인을 설치하세요. |
| — | [oh-my-pi (omp)](../../docs/omp-integration.md) | 네이티브 패키지 확장 기능 | `omp plugin install tokenjuice` | OMP 패키지 확장 기능을 통해 포그라운드에서 성공한 Bash 명령의 결과를 압축 |
| — | [OpenHanako / HanaAgent](../../docs/openhanako-integration.md) | 네이티브 결과 처리 플러그인 | `dist/hosts/openhanako/bundle/`을 Hana의 플러그인 디렉터리에 복사 | Linux용 app-core에서 실행이 완료된 `exec_command`의 결과를 대상으로 검증했습니다. 데스크톱 및 PTY 세션은 아직 검증되지 않았습니다. |
| <img width="48" height="48" src="../../docs/logos/openhands.png" alt="OpenHands" /> | [OpenHands](../../docs/openhands-integration.md) | 명시적 래핑 | `tokenjuice wrap -- <command>` | 수동 래핑; [기존 훅 제거](../../docs/openhands-integration.md) |
| — | [OmO](../../docs/omo-integration.md) | 결과 대체 | `tokenjuice install omo` | 독립 실행형 OmO는 최상위 Bash 명령의 결과를 처리하며, 파일을 읽은 내용과 원본 출력, 실패 결과는 그대로 유지 |
| <img width="48" height="48" src="../../docs/logos/pi.png" alt="pi" /> | [pi](../../docs/spec.md#install-doctor-and-uninstall) | 결과 대체 | `tokenjuice install pi` | `~/.pi/agent/extensions/tokenjuice.js` |
| — | [pi-go](../../docs/pi-go-integration.md) | 지침 제공 | `tokenjuice install pi-go` | `.pi/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/plandex.png" alt="Plandex" /> | [Plandex](../../docs/plandex-integration.md) | 지침 제공 | `tokenjuice install plandex` | `PLANDEX.tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/qclaw.png" alt="QClaw" /> | [QClaw](../../docs/qclaw-migration.md) | 마이그레이션 전용 | WorkBuddy 마이그레이션 가이드 참조 | QClaw용 훅 설치 프로그램 없음; WorkBuddy는 별도 검증 필요 |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder (guidance)" /> | [Qoder (guidance)](../../docs/qoder-integration.md) | 지침 제공 | `tokenjuice install qoder` | `AGENTS.md`; 결과 대체 훅을 사용하려면 `qoder-cli` 선택 |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="Qoder CLI" /> | [Qoder CLI](../../docs/qoder-integration.md) | 결과 대체 | `tokenjuice install qoder-cli` | 네이티브 `PostToolUse`; 아래의 Qoder 지침 제공 방식과 별개 |
| <img width="48" height="48" src="../../docs/logos/qoder.png" alt="QoderWork skills" /> | [QoderWork skills](../../docs/qoderwork-integration.md) | 지침 제공 | `tokenjuice install qoderwork` | `~/.qoderwork/skills/tokenjuice/SKILL.md`의 지침 제공 스킬 |
| — | [QwenPaw](../../docs/qwenpaw-integration.md) | 작업 공간 스킬을 통한 지침 제공 | [패키지에 포함된 스킬](../../packaging/skills/qwenpaw/tokenjuice/SKILL.md)을 가져올 때 QwenPaw의 `--agent-id` 옵션 사용 | 작업 공간을 명시적으로 선택해야 함; 네이티브 가져오기 및 명령 실행은 검증되지 않음 |
| <img width="48" height="48" src="../../docs/logos/qodo.png" alt="Qodo Code Review" /> | [Qodo Code Review](../../docs/qodo-integration.md) | 지침 제공 | `tokenjuice install qodo` | `.pr_agent.toml` |
| <img width="48" height="48" src="../../docs/logos/qwen-code.png" alt="Qwen Code" /> | [Qwen Code](../../docs/qwen-code-integration.md) | 도구 실행 전 래핑 | `tokenjuice install qwen-code` | `.qwen/settings.json` |
| <img width="48" height="48" src="../../docs/logos/qwenwork.png" alt="QwenWork" /> | [QwenWork](../../docs/qwenwork-integration.md) | 지침 제공 | `tokenjuice install qwenwork` | `~/.qwenwork/skills/tokenjuice/SKILL.md`의 지침 제공 스킬 |
| <img width="48" height="48" src="../../docs/logos/replit.png" alt="Replit Agent" /> | [Replit Agent](../../docs/replit-integration.md) | 지침 제공 | `tokenjuice install replit` | `replit.md` |
| <img width="48" height="48" src="../../docs/logos/roo.png" alt="Roo Code" /> | [Roo Code](../../docs/roo-integration.md) | 지침 제공 | `tokenjuice install roo` | `.roo/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/rovo.png" alt="Rovo Dev CLI" /> | [Rovo Dev CLI](../../docs/rovo-integration.md) | 지침 제공 | `tokenjuice install rovo` | `AGENTS.md` |
| — | [Ruler](../../docs/ruler-integration.md) | 지침 제공 | `tokenjuice install ruler` | `.ruler/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/stagewise.png" alt="Stagewise" /> | [Stagewise](../../docs/stagewise-integration.md) | 지침 제공 | `tokenjuice install stagewise` | `.stagewise/skills/tokenjuice/SKILL.md` |
| <img width="48" height="48" src="../../docs/logos/swe-agent.png" alt="SWE-agent" /> | [SWE-agent](../../docs/swe-agent-integration.md) | 지침 제공 | `tokenjuice install swe-agent` | `.swe-agent/tokenjuice.yaml` |
| <img width="48" height="48" src="../../docs/logos/t3-code.png" alt="T3 Code" /> | [T3 Code](../../docs/t3-code-integration.md) | 제공자 통합 | Codex, Claude Code, OpenCode 중 선택한 제공자 설정 | 도구를 실행하는 컴퓨터에 설치; 별도의 T3 설치 프로그램 없음 |
| <img width="48" height="48" src="../../docs/logos/tabby.png" alt="Tabby" /> | [Tabby](../../docs/tabby-integration.md) | 지침 제공 | `tokenjuice install tabby` | `~/.tabby/config.toml` |
| <img width="48" height="48" src="../../docs/logos/tabnine.png" alt="Tabnine CLI" /> | [Tabnine CLI](../../docs/tabnine-integration.md) | 지침 제공 | `tokenjuice install tabnine` | `TABNINE.md` |
| <img width="48" height="48" src="../../docs/logos/trae.png" alt="Trae" /> | [Trae](../../docs/trae-integration.md) | 지침 제공 | `tokenjuice install trae` | `.trae/rules/project_rules.md` |
| — | [Tuanjie Codely CLI](../../docs/codely-cli-integration.md) | 도구 실행 전 래핑 | `tokenjuice install codely-cli` | `~/.codely-cli/settings.json`; 베타 버전으로, 단발 실행 시 정책상 제한이 적용됩니다. 모델로의 결과 전달 및 Cowork 데스크톱은 검증되지 않았습니다. |
| <img width="48" height="48" src="../../docs/logos/uipath.png" alt="UiPath for Coding Agents" /> | [UiPath for Coding Agents](../../docs/uipath-integration.md) | 지침 제공 | `tokenjuice install uipath` | `AGENTS.md` |
| <img width="48" height="48" src="../../docs/logos/copilot-cli.png" alt="VS Code Copilot Chat (Local)" /> | [VS Code Copilot Chat (Local)](../../docs/vscode-copilot-integration.md) | 도구 실행 전 래핑 | `tokenjuice install vscode-copilot` | `~/.copilot/hooks/tokenjuice-vscode.json` |
| <img width="48" height="48" src="../../docs/logos/warp.png" alt="Warp" /> | [Warp](../../docs/warp-integration.md) | 지침 제공 | `tokenjuice install warp` | `AGENTS.md` / `WARP.md` |
| <img width="48" height="48" src="../../docs/logos/windsurf.png" alt="Windsurf" /> | [Windsurf](../../docs/windsurf-integration.md) | 지침 제공 | `tokenjuice install windsurf` | `.windsurf/rules/tokenjuice.md` |
| <img width="48" height="48" src="../../docs/logos/workbuddy.png" alt="WorkBuddy" /> | [WorkBuddy](../../docs/workbuddy-integration.md) | 스킬 수동 가져오기 | 패키지에 포함된 [WorkBuddy 스킬](../../packaging/skills/workbuddy/tokenjuice/SKILL.md) 가져오기 | 데스크톱에서의 가져오기 및 실행은 검증되지 않음; CodeBuddy CLI와 별개 |
| <img width="48" height="48" src="../../docs/logos/zed.png" alt="Zed" /> | [Zed](../../docs/zed-integration.md) | 지침 제공 | `tokenjuice install zed` | `.rules` |
| <img width="48" height="48" src="../../docs/logos/zencoder.png" alt="Zencoder" /> | [Zencoder](../../docs/zencoder-integration.md) | 지침 제공 | `tokenjuice install zencoder` | `.zencoder/rules/tokenjuice.md` |

밝은 테마와 어두운 테마 모두에서 로고가 잘 보이도록 여백을 둔 타일 이미지를 로컬에 저장해 사용합니다. 대시(—)는 확인된 프로젝트 로고가 없다는 뜻입니다. [로고 출처 및 기준](../../docs/logos/README.md)을 참조하세요.

### 설치 시 참고 사항

예를 들어 Claude Code는 도구 실행 전에 명령을 래핑합니다.

```bash
tokenjuice install claude-code
tokenjuice doctor claude-code
```

해당 호스트의 가이드에 따라 호스트를 다시 시작하거나 새 세션을 시작하세요.
doctor 검사에 통과하면 tokenjuice가 관리하는 설정이 올바르다는 점은 확인할 수 있습니다. 하지만 호스트가 설정을 불러왔거나 압축된 출력을 전달했다는 뜻은 아닙니다.
tokenjuice가 관리하는 연동 설정을 제거하려면 `tokenjuice uninstall claude-code`를 실행하세요.

OpenClaw는 외부 플러그인 `@openclaw/tokenjuice`를 사용합니다.

```bash
openclaw plugins install @openclaw/tokenjuice
openclaw config set plugins.entries.tokenjuice.enabled true
openclaw gateway restart
```

사용 중인 OpenClaw 버전에 맞는 플러그인을 설치하세요. 호스트 호환성은 [OpenClaw 가이드](https://docs.openclaw.ai/tools/tokenjuice)를 참조하세요.

OpenClaw 어댑터는 셸 실행 결과를 압축하지만 Code Mode의 JavaScript 실행 결과는 압축하지 않습니다.
`code`가 포함된 Code Mode 입력은 그대로 전달됩니다. OpenClaw가 같은 JavaScript 코드를
`command`라는 별칭으로도 제공하는 경우에도 마찬가지입니다. 반면 `command`에
실제 셸 명령이 들어 있으면 기존의 출력 압축 및 조회 결과 보호 기능이 그대로 적용됩니다.

## 명령어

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

`reduce`는 기존 텍스트를 압축합니다. `wrap`은 명령을 실행하고 그 과정에서 수집한 출력을 압축합니다.
`reduce-json`은 어댑터가 프로그램 간 통신에 사용하는 프로토콜을 제공합니다.
옵션, JSON 메시지 구조, 규칙, 저장 방식은 [사양서](../../docs/spec.md)를 참조하세요.

## 출력 및 저장

호스트 통합 기능은 파일을 읽은 내용을 그대로 보존하고, 압축 대상에 해당하는 출력에는 각 통합 문서에 명시된 압축 정책을 적용합니다.
실패한 명령의 표준 출력(stdout), 표준 오류(stderr), 종료 상태를 캡처 한도 내에서 보존하려면 `--keep-failures`를 사용하세요.
도구 실행 전에 명령을 자동으로 래핑하는 경우에는 이 옵션이 활성화됩니다.

`--raw` 또는 그 별칭인 `--full`을 사용하면 출력을 압축하지 않습니다. 이때도 캡처 한도는 그대로 적용되며 기본값은 `4mb`입니다.
더 많은 출력을 캡처하려면 `--max-capture-bytes` 값을 늘리세요.

원본 아티팩트는 `--store` 옵션을 지정한 경우에만 저장됩니다.
단, Pi 확장 기능은 예외입니다. 출력을 다시 작성할 때마다 원본 바이트를 저장하므로 `tokenjuice cat <artifact-id>`로 원본을 조회할 수 있습니다.
아티팩트를 저장할 디렉터리는 `TOKENJUICE_ARTIFACT_DIR`로 지정하세요.

통계에는 크기가 제한된 메타데이터 세그먼트를 사용합니다. `tokenjuice stats --limit 1000`은 전체 데이터 중 집계에 포함된 범위와 다음 페이지를 조회할 커서를 표시합니다.
메타데이터와 훅 디버깅용 텔레메트리 기록을 끄려면 `TOKENJUICE_STATS=off`로 설정하거나 `--no-stats` 옵션을 전달하세요.

규칙은 내장 규칙, `~/.config/tokenjuice/rules`, `.tokenjuice/rules` 순으로 불러옵니다.
ID가 같은 규칙은 나중에 불러온 규칙이 앞선 규칙을 덮어씁니다. [Lean, TLA+ 및 개발 도구용 내장 검사](../../docs/rules.md#built-in-checks-and-proof-tools)를 참조하거나
[직접 규칙을 작성하세요](../../docs/rules.md#shape).

## 문서

- [문서 색인](../../docs/README.md) — 모든 통합 가이드 및 참조 문서
- [하네스 및 프레임워크 목록](#하네스-및-프레임워크-목록) — 설정 방법 및 설정 파일 위치
- [지원 및 검증 현황](../../docs/adapter-support-matrix.md) — 검증 근거 및 검증 범위의 한계
- [사양서](../../docs/spec.md) — CLI, 어댑터 프로토콜, 출력 압축 및 저장
- [기여 가이드](../../CONTRIBUTING.md) — 개발 및 검증
- [보안](../../SECURITY.md) — 취약점 비공개 신고

💙 제작: [Vincent Koc](https://github.com/vincentkoc).
