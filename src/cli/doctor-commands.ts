import { doctorMimoCodeHook } from "../hosts/mimo-code/index.js";
import { doctorOmoExtension } from "../hosts/omo/index.js";
import { doctorEmpryoHook } from "../hosts/empryo/index.js";
import { doctorPaimonSkill } from "../hosts/paimon/index.js";
import { doctorMisterMorphSkill } from "../hosts/mister-morph/index.js";
import { doctorShelleySkill } from "../hosts/shelley/index.js";
import { doctorCraftAgentsSkill } from "../hosts/craft-agents/index.js";
import { doctorAtomCodeSkill } from "../hosts/atomcode/index.js";
import { doctorMuseCodeSkill } from "../hosts/muse-code/index.js";
import { doctorMiniQSkill } from "../hosts/miniq/index.js";
import { doctorDevEcoExtension } from "../hosts/deveco/index.js";
import { doctorCodelyCliHook } from "../hosts/codely-cli/index.js";
import type { PathDoctorReport } from "../hosts/shared/instruction-doctor.js";
import { doctorOpenCodeV2Extension } from "../hosts/opencode/v2/index.js";
import { doctorQoderHook } from "../hosts/qoder/hook-install.js";
import { doctorSnowCliHook } from "../hosts/snow-cli/index.js";
import { doctorQwenWorkSkill } from "../hosts/qwenwork/index.js";
import { doctorQoderWorkSkill } from "../hosts/qoderwork/index.js";
// Per-target handlers for `tokenjuice doctor <target>` (hosts plus `doctor hooks`).
// Each handler is keyed by the target name and its aliases in doctorCommands.

import { doctorAdalInstructions } from "../hosts/adal/index.js";
import { doctorAetherPrompt } from "../hosts/aether/index.js";
import { doctorAictlInstructions } from "../hosts/aictl/index.js";
import { doctorAiMemoryProtocolMemory } from "../hosts/ai-memory-protocol/index.js";
import { doctorAgentLayerInstructions } from "../hosts/agent-layer/index.js";
import { doctorAgentInitInstructions } from "../hosts/agentinit/index.js";
import { doctorAgentlinkInstructions } from "../hosts/agentlink/index.js";
import { doctorAgentloomRule } from "../hosts/agentloom/index.js";
import { doctorAgentsCliMemory } from "../hosts/agents-cli/index.js";
import { doctorAgentsMdInstructions } from "../hosts/agents-md/index.js";
import { doctorAgentsGeRule } from "../hosts/agentsge/index.js";
import { doctorAgentsMeshRule } from "../hosts/agentsmesh/index.js";
import { doctorAmazonQRule } from "../hosts/amazon-q/index.js";
import { doctorAmpInstructions } from "../hosts/amp/index.js";
import { doctorAiderConvention } from "../hosts/aider/index.js";
import { doctorAntigravityRule } from "../hosts/antigravity/index.js";
import { doctorAnywhereAgentsInstructions } from "../hosts/anywhere-agents/index.js";
import { doctorAugmentRule } from "../hosts/augment/index.js";
import { doctorAvanteInstructions } from "../hosts/avante/index.js";
import { doctorBazSkill } from "../hosts/baz/index.js";
import { doctorBitoGuidelines } from "../hosts/bito/index.js";
import { doctorBlackboxSkill } from "../hosts/blackbox/index.js";
import { doctorBlocksSkill } from "../hosts/blocks/index.js";
import { doctorClawdbotSkill } from "../hosts/clawdbot/index.js";
import { doctorBobInstructions } from "../hosts/bob/index.js";
import { doctorBuilderRule } from "../hosts/builder/index.js";
import { doctorCharlieInstructions } from "../hosts/charlie/index.js";
import { doctorClaudeCodeHook } from "../hosts/claude-code/index.js";
import { doctorClineHook } from "../hosts/cline/index.js";
import { doctorCodeAntInstructions } from "../hosts/codeant/index.js";
import { doctorCodebuffInstructions } from "../hosts/codebuff/index.js";
import { doctorCodegenInstructions } from "../hosts/codegen/index.js";
import { doctorCoderAgentsSkill } from "../hosts/coder-agents/index.js";
import { doctorCodeRabbitConfig } from "../hosts/coderabbit/index.js";
import { doctorCodeBuddyHook } from "../hosts/codebuddy/index.js";
import { doctorZCodeHook } from "../hosts/zcode/index.js";
import { doctorCommandCodeHook } from "../hosts/command-code/index.js";
import { doctorContinueRule } from "../hosts/continue/index.js";
import { doctorCodexHook } from "../hosts/codex/index.js";
import { doctorCopilotAgentHook } from "../hosts/copilot-agent/index.js";
import { doctorCopilotCliHook, getCopilotCliInstructionsSnippet } from "../hosts/copilot-cli/index.js";
import { doctorCrushSkill } from "../hosts/crush/index.js";
import { doctorCursorHook } from "../hosts/cursor/index.js";
import { doctorDeepAgentsInstructions } from "../hosts/deepagents/index.js";
import { doctorDevinHook } from "../hosts/devin/index.js";
import { doctorDotAgentsRule } from "../hosts/dot-agents/index.js";
import { doctorDockerAgentPrompt } from "../hosts/docker-agent/index.js";
import { doctorDroidHook } from "../hosts/droid/index.js";
import { doctorEcaSkill } from "../hosts/eca/index.js";
import { doctorNanobotSkill } from "../hosts/nanobot/index.js";
import { doctorElyraSkill } from "../hosts/elyra/index.js";
import { doctorFirebaseStudioRule } from "../hosts/firebase-studio/index.js";
import { doctorForgeCodeInstructions } from "../hosts/forgecode/index.js";
import { doctorGeminiCliHook } from "../hosts/gemini-cli/index.js";
import { doctorGitLabDuoRule } from "../hosts/gitlab-duo/index.js";
import { doctorGooseHints } from "../hosts/goose/index.js";
import { doctorGreptileRule } from "../hosts/greptile/index.js";
import { doctorGrokBuildInstructions } from "../hosts/grok-build/index.js";
import { doctorFxInstructions } from "../hosts/fx/index.js";
import { doctorGrokBotRule } from "../hosts/grok-bot/index.js";
import { doctorGrokCliHook } from "../hosts/grok-cli/index.js";
import { doctorGptmeInstructions } from "../hosts/gptme/index.js";
import { doctorJean2Instructions } from "../hosts/jean2/index.js";
import { doctorJetBrainsAiRule } from "../hosts/jetbrains-ai/index.js";
import { doctorJunieInstructions } from "../hosts/junie/index.js";
import { doctorJulesInstructions } from "../hosts/jules/index.js";
import { doctorLeanCtlInstructions } from "../hosts/leanctl/index.js";
import { doctorKimiHook } from "../hosts/kimi/index.js";
import { doctorKiroSteering } from "../hosts/kiro/index.js";
import { doctorKiloRule } from "../hosts/kilo/index.js";
import { doctorKnownsInstructions } from "../hosts/knowns/index.js";
import { doctorLocalCodePlugin } from "../hosts/localcode/index.js";
import { doctorMcpAgentDefinition } from "../hosts/mcp-agent/index.js";
import { doctorMiniSweAgentConfig } from "../hosts/mini-swe-agent/index.js";
import { doctorSweAgentConfig } from "../hosts/swe-agent/index.js";
import { doctorStagewiseSkill } from "../hosts/stagewise/index.js";
import { doctorMistralVibeInstructions } from "../hosts/mistral-vibe/index.js";
import { doctorMuxHook } from "../hosts/mux/index.js";
import { doctorNovaKitInstructions } from "../hosts/novakit/index.js";
import { doctorOnaSkill } from "../hosts/ona/index.js";
import { doctorOpenCodeExtension } from "../hosts/opencode/index.js";
import { doctorOpenInterpreterInstructions } from "../hosts/open-interpreter/index.js";
import { doctorOpenHandsHook } from "../hosts/openhands/index.js";
import { doctorOpenWebUITool } from "../hosts/openwebui/index.js";
import { doctorPiExtension } from "../hosts/pi/index.js";
import { doctorPiGoSkill } from "../hosts/pi-go/index.js";
import { doctorPlandexConvention } from "../hosts/plandex/index.js";
import { doctorQodoReviewConfig } from "../hosts/qodo/index.js";
import { doctorQoderInstructions } from "../hosts/qoder/index.js";
import { doctorAnteInstructions } from "../hosts/ante/index.js";
import { doctorQwenCodeHook } from "../hosts/qwen-code/index.js";
import { doctorReplitInstructions } from "../hosts/replit/index.js";
import { doctorRooInstructions } from "../hosts/roo/index.js";
import { doctorRovoInstructions } from "../hosts/rovo/index.js";
import { doctorRulerRule } from "../hosts/ruler/index.js";
import { doctorTabbySystemPrompt } from "../hosts/tabby/index.js";
import { doctorTabnineInstructions } from "../hosts/tabnine/index.js";
import { doctorTraeRule } from "../hosts/trae/index.js";
import { doctorUiPathInstructions } from "../hosts/uipath/index.js";
import { doctorVscodeCopilotHook, getVscodeCopilotInstructionsSnippet } from "../hosts/vscode-copilot/index.js";
import { doctorWarpInstructions } from "../hosts/warp/index.js";
import { doctorWindsurfRule } from "../hosts/windsurf/index.js";
import { doctorZedInstructions } from "../hosts/zed/index.js";
import { doctorZencoderRule } from "../hosts/zencoder/index.js";
import { doctorInstalledHooks } from "../hosts/shared/hook-doctor.js";
import { formatHookDoctorReport, writeDoctorList } from "./doctor-output.js";
import { createHostCommand } from "./host-command.js";
import type { HostCommandHandler, ParsedArgs } from "./command-types.js";

function createDoctorCommand<Report extends { status: string }>(
  run: (args: ParsedArgs) => Promise<Report>,
  writeText: (report: Report, args: ParsedArgs) => void,
): HostCommandHandler {
  return createHostCommand(run, writeText, (report) => report.status === "broken" ? 1 : 0);
}

function createFileDoctorCommand<PathKey extends string>(
  label: string,
  pathKey: PathKey,
  run: (args: ParsedArgs) => Promise<PathDoctorReport<PathKey>>,
  showMissingPaths = false,
): HostCommandHandler {
  return createDoctorCommand(run, (report) => {
    process.stdout.write(`${label} path: ${report[pathKey]}\n`);
    process.stdout.write(`health: ${report.status}\n`);
    writeDoctorList("issues", report.issues);
    if (showMissingPaths) {
      writeDoctorList("missing paths", report.missingPaths);
    }
    writeDoctorList("advisories", report.advisories);
    process.stdout.write(`repair: ${report.fixCommand}\n`);
  });
}

const doctorHooksCommand = createDoctorCommand((args) => doctorInstalledHooks({ local: args.local }), (report) => {
  process.stdout.write(formatHookDoctorReport(report));
});

const doctorAdalCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorAdalInstructions());

const doctorAetherCommand = createDoctorCommand(() => doctorAetherPrompt(), (report) => {
  process.stdout.write(`prompt path: ${report.promptPath}\n`);
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorAiderCommand = createFileDoctorCommand("convention", "conventionPath", () => doctorAiderConvention());

const doctorAictlCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorAictlInstructions(), true);

const doctorAiMemoryProtocolCommand = createFileDoctorCommand("memory", "memoryPath", () => doctorAiMemoryProtocolMemory(), true);

const doctorAgentLayerCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorAgentLayerInstructions());

const doctorAgentinitCommand = createDoctorCommand(() => doctorAgentInitInstructions(), (report) => {
  process.stdout.write(`instructions path: ${report.instructionsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
  process.stdout.write(`sync: ${report.syncCommand}\n`);
});

const doctorAgentlinkCommand = createDoctorCommand(() => doctorAgentlinkInstructions(), (report) => {
  process.stdout.write(`instructions path: ${report.instructionsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
  process.stdout.write(`sync: ${report.syncCommand}\n`);
});

const doctorAgentloomCommand = createFileDoctorCommand("rule", "rulePath", () => doctorAgentloomRule());

const doctorAgentsCliCommand = createDoctorCommand(() => doctorAgentsCliMemory(), (report) => {
  process.stdout.write(`memory path: ${report.instructionsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
  process.stdout.write(`sync: ${report.syncCommand}\n`);
});

const doctorAgentsMdCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorAgentsMdInstructions());

const doctorAgentsgeCommand = createFileDoctorCommand("rule", "rulePath", () => doctorAgentsGeRule());

const doctorAgentsmeshCommand = createFileDoctorCommand("rule", "rulePath", () => doctorAgentsMeshRule(), true);

const doctorAmazonQCommand = createFileDoctorCommand("rule", "rulePath", () => doctorAmazonQRule(), true);

const doctorAmpCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorAmpInstructions());

const doctorAntigravityCommand = createFileDoctorCommand("rule", "rulePath", () => doctorAntigravityRule());

const doctorAnywhereAgentsCommand = createDoctorCommand(() => doctorAnywhereAgentsInstructions(), (report) => {
  process.stdout.write(`instructions path: ${report.instructionsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
  process.stdout.write(`sync: ${report.syncCommand}\n`);
});

const doctorAugmentCommand = createFileDoctorCommand("rule", "rulePath", () => doctorAugmentRule());

const doctorAvanteCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorAvanteInstructions());

const doctorBazCommand = createFileDoctorCommand("skill", "skillPath", () => doctorBazSkill(), true);

const doctorBitoCommand = createDoctorCommand(() => doctorBitoGuidelines(), (report) => {
  process.stdout.write(`config path: ${report.configPath}\n`);
  process.stdout.write(`guidelines path: ${report.guidelinesPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorBlackboxCommand = createFileDoctorCommand("skill", "skillPath", () => doctorBlackboxSkill(), true);

const doctorBlocksCommand = createFileDoctorCommand("skill", "skillPath", () => doctorBlocksSkill(), true);

const doctorClawdbotCommand = createFileDoctorCommand("skill", "skillPath", () => doctorClawdbotSkill(), true);

const doctorBobCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorBobInstructions());

const doctorBuilderCommand = createFileDoctorCommand("rule", "rulePath", () => doctorBuilderRule());

const doctorCharlieCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorCharlieInstructions());

const doctorCodexCommand = createDoctorCommand((args) => doctorCodexHook(undefined, {
    local: args.local,
    ...(args.noOmit ? { noOmit: true } : {}),
  }), (report) => {
  process.stdout.write(`hooks path: ${report.hooksPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  if (report.featureFlag.enabled) {
    const source = report.featureFlag.key ? `[features].${report.featureFlag.key}` : "default-on";
    process.stdout.write(
      `feature flag: hooks enabled via ${source} (${report.featureFlag.configPath})\n`,
    );
  } else {
    const where = report.featureFlag.configExists
      ? `${report.featureFlag.configPath} (missing or disabled)`
      : `no ${report.featureFlag.configPath}`;
    process.stdout.write(`feature flag: hooks disabled — ${where}\n`);
    process.stdout.write(`   ${report.featureFlag.fixHint}\n`);
  }
  if (report.runtimeConfig.configExists) {
    process.stdout.write(
      `codex config: approval_policy=${report.runtimeConfig.approvalPolicy ?? "(default)"}, sandbox_mode=${report.runtimeConfig.sandboxMode ?? "(default)"}, approvals_reviewer=${report.runtimeConfig.approvalsReviewer ?? "(default)"}\n`,
    );
  }
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorOmoCommand = createDoctorCommand((args) => doctorOmoExtension({ local: args.local }), (report) => {
  process.stdout.write(`extension path: ${report.extensionPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorPiCommand = createDoctorCommand(() => doctorPiExtension(), (report) => {
  process.stdout.write(`extension path: ${report.extensionPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorPiGoCommand = createFileDoctorCommand("skill", "skillPath", () => doctorPiGoSkill(), true);

const doctorDevEcoCommand = createDoctorCommand((args) => doctorDevEcoExtension({ local: args.local }), (report) => {
  process.stdout.write(`extension path: ${report.extensionPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorOpencodeV2Command = createDoctorCommand((args) => doctorOpenCodeV2Extension({ local: args.local }), (report) => {
  process.stdout.write(`extension path: ${report.extensionPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorMimoCodeCommand = createDoctorCommand((args) => doctorMimoCodeHook({ local: args.local }), (report) => {
  process.stdout.write(`hook path: ${report.extensionPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorOpencodeCommand = createDoctorCommand(() => doctorOpenCodeExtension(), (report) => {
  process.stdout.write(`extension path: ${report.extensionPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorPlandexCommand = createFileDoctorCommand("convention", "conventionPath", () => doctorPlandexConvention());

const doctorAnteCommand = createFileDoctorCommand("instructions", "instructionsPath", (args) => doctorAnteInstructions(args.positionals[1]), true);


const doctorQoderCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorQoderInstructions(), true);

const doctorReplitCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorReplitInstructions(), true);

const doctorQoderCliCommand = createDoctorCommand((args) => doctorQoderHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorAtomCodeCommand = createFileDoctorCommand("skill", "skillPath", () => doctorAtomCodeSkill());

const doctorCraftAgentsCommand = createDoctorCommand((args) => doctorCraftAgentsSkill({ workspaceDir: args.positionals[1] }), (report) => {
  process.stdout.write(`skill path: ${report.skillPath || "(workspace not selected)"}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorSnowCliCommand = createDoctorCommand((args) => doctorSnowCliHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorQoderWorkCommand = createFileDoctorCommand("skill", "skillPath", () => doctorQoderWorkSkill());

const doctorMiniQCommand = createFileDoctorCommand("skill", "skillPath", () => doctorMiniQSkill());

const doctorMuseCodeCommand = createFileDoctorCommand("skill", "skillPath", () => doctorMuseCodeSkill(), true);

const doctorQwenWorkCommand = createFileDoctorCommand("skill", "skillPath", () => doctorQwenWorkSkill());

const doctorPaimonCommand = createFileDoctorCommand("skill", "skillPath", () => doctorPaimonSkill());

const doctorMisterMorphCommand = createFileDoctorCommand("skill", "skillPath", () => doctorMisterMorphSkill());

const doctorShelleyCommand = createFileDoctorCommand("skill", "skillPath", () => doctorShelleySkill());

const doctorQwenCodeCommand = createDoctorCommand((args) => doctorQwenCodeHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorCommandCodeCommand = createDoctorCommand((args) => doctorCommandCodeHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorCrushCommand = createFileDoctorCommand("skill", "skillPath", () => doctorCrushSkill(), true);

const doctorCursorCommand = createDoctorCommand((args) => doctorCursorHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`hooks path: ${report.hooksPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorDeepagentsCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorDeepAgentsInstructions());

const doctorDevinCommand = createDoctorCommand((args) => doctorDevinHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`hooks path: ${report.hooksPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  writeDoctorList("missing paths", report.missingPaths);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorDotAgentsCommand = createDoctorCommand(() => doctorDotAgentsRule(), (report) => {
  process.stdout.write(`rule path: ${report.rulePath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
  process.stdout.write(`sync: ${report.syncCommand}\n`);
});

const doctorDockerAgentCommand = createFileDoctorCommand("prompt", "promptPath", () => doctorDockerAgentPrompt());

const doctorCopilotAgentCommand = createDoctorCommand((args) => doctorCopilotAgentHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`hooks path: ${report.hooksPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorEcaCommand = createFileDoctorCommand("skill", "skillPath", () => doctorEcaSkill(), true);
const doctorNanobotCommand = createFileDoctorCommand("skill", "skillPath", () => doctorNanobotSkill(), true);

const doctorElyraCommand = createFileDoctorCommand("skill", "skillPath", () => doctorElyraSkill(), true);

const doctorFirebaseStudioCommand = createFileDoctorCommand("rules", "rulePath", () => doctorFirebaseStudioRule(), true);

const doctorForgecodeCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorForgeCodeInstructions(), true);

const doctorCodelyCliCommand = createDoctorCommand((args) => doctorCodelyCliHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorGeminiCliCommand = createDoctorCommand((args) => doctorGeminiCliHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorGitlabDuoCommand = createFileDoctorCommand("rule", "rulePath", () => doctorGitLabDuoRule(), true);

const doctorGrokCliCommand = createDoctorCommand((args) => doctorGrokCliHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorGptmeCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorGptmeInstructions());

const doctorJean2Command = createFileDoctorCommand("instructions", "instructionsPath", () => doctorJean2Instructions());

const doctorGrokBuildCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorGrokBuildInstructions(), true);
const doctorFxCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorFxInstructions(), true);

const doctorGrokBotCommand = createFileDoctorCommand("rule", "rulePath", () => doctorGrokBotRule(), true);

const doctorGooseCommand = createFileDoctorCommand("hints", "hintsPath", () => doctorGooseHints());

const doctorGreptileCommand = createFileDoctorCommand("rule", "rulePath", () => doctorGreptileRule(), true);

const doctorQodoCommand = createFileDoctorCommand("config", "configPath", () => doctorQodoReviewConfig(), true);

const doctorCoderabbitCommand = createFileDoctorCommand("config", "configPath", () => doctorCodeRabbitConfig(), true);

const doctorJetbrainsAiCommand = createFileDoctorCommand("rule", "rulePath", () => doctorJetBrainsAiRule());

const doctorJunieCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorJunieInstructions());

const doctorJulesCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorJulesInstructions());

const doctorLeanctlCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorLeanCtlInstructions());

const doctorKimiCommand = createDoctorCommand((args) => doctorKimiHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`config path: ${report.configPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorLocalcodeCommand = createDoctorCommand(() => doctorLocalCodePlugin(), (report) => {
  process.stdout.write(`plugin dir: ${report.pluginDir}\n`);
  process.stdout.write(`manifest path: ${report.manifestPath}\n`);
  process.stdout.write(`entrypoint path: ${report.indexPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorOpenhandsCommand = createDoctorCommand((args) => doctorOpenHandsHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`hooks path: ${report.hooksPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorOpenwebuiCommand = createFileDoctorCommand("tool", "toolPath", () => doctorOpenWebUITool());

const doctorMcpAgentCommand = createFileDoctorCommand("agent", "agentPath", () => doctorMcpAgentDefinition());

const doctorMiniSweAgentCommand = createFileDoctorCommand("config", "configPath", () => doctorMiniSweAgentConfig());

const doctorSweAgentCommand = createFileDoctorCommand("config", "configPath", () => doctorSweAgentConfig());

const doctorStagewiseCommand = createFileDoctorCommand("skill", "skillPath", () => doctorStagewiseSkill(), true);

const doctorOpenInterpreterCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorOpenInterpreterInstructions());

async function doctorVscodeCopilotCommand(args: ParsedArgs): Promise<number> {
  if (args.printInstructions) {
    process.stdout.write(getVscodeCopilotInstructionsSnippet());
    return 0;
  }
  const report = await doctorVscodeCopilotHook(undefined, { local: args.local });

  if (args.format === "json") {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    return report.status === "broken" ? 1 : 0;
  }

  process.stdout.write(`hooks path: ${report.hooksPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
  return report.status === "broken" ? 1 : 0;
}

const doctorZedCommand = createFileDoctorCommand("rules", "instructionsPath", () => doctorZedInstructions());

const doctorZencoderCommand = createFileDoctorCommand("rule", "rulePath", () => doctorZencoderRule());

const doctorRooCommand = createFileDoctorCommand("rules", "instructionsPath", () => doctorRooInstructions());

const doctorRovoCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorRovoInstructions());

const doctorRulerCommand = createFileDoctorCommand("rule", "rulePath", () => doctorRulerRule());

const doctorTabnineCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorTabnineInstructions());

const doctorTabbyCommand = createFileDoctorCommand("config", "configPath", () => doctorTabbySystemPrompt());

const doctorTraeCommand = createFileDoctorCommand("rule", "rulePath", () => doctorTraeRule());

const doctorUipathCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorUiPathInstructions());

const doctorKiloCommand = createDoctorCommand(() => doctorKiloRule(), (report) => {
  process.stdout.write(`rule path: ${report.rulePath}\n`);
  process.stdout.write(`config path: ${report.configPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorMistralVibeCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorMistralVibeInstructions(), true);

const doctorMuxCommand = createDoctorCommand((args) => doctorMuxHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`hook path: ${report.hookPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorNovakitCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorNovaKitInstructions(), true);

const doctorKnownsCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorKnownsInstructions(), true);

const doctorOnaCommand = createFileDoctorCommand("skill", "skillPath", () => doctorOnaSkill());

const doctorWarpCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorWarpInstructions(), true);

const doctorKiroCommand = createFileDoctorCommand("steering", "steeringPath", () => doctorKiroSteering());

const doctorWindsurfCommand = createFileDoctorCommand("rule", "rulePath", () => doctorWindsurfRule());

async function doctorCopilotCliCommand(args: ParsedArgs): Promise<number> {
  if (args.printInstructions) {
    process.stdout.write(getCopilotCliInstructionsSnippet());
    return 0;
  }
  const report = await doctorCopilotCliHook(undefined, { local: args.local });

  if (args.format === "json") {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    return report.status === "broken" ? 1 : 0;
  }

  process.stdout.write(`hooks path: ${report.hooksPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
  return report.status === "broken" ? 1 : 0;
}

const doctorClaudeCodeCommand = createDoctorCommand((args) => doctorClaudeCodeHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorClineCommand = createDoctorCommand((args) => doctorClineHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`hook path: ${report.hookPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  writeDoctorList("advisories", report.advisories);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorCodebuffCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorCodebuffInstructions());

const doctorCodeantCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorCodeAntInstructions());

const doctorCodegenCommand = createFileDoctorCommand("instructions", "instructionsPath", () => doctorCodegenInstructions());

const doctorCoderAgentsCommand = createFileDoctorCommand("skill", "skillPath", () => doctorCoderAgentsSkill(), true);

const doctorEmpryoCommand = createDoctorCommand((args) => doctorEmpryoHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  writeDoctorList("missing paths", report.missingPaths);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorZCodeCommand = createDoctorCommand((args) => doctorZCodeHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorCodebuddyCommand = createDoctorCommand((args) => doctorCodeBuddyHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("missing paths", report.missingPaths);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

const doctorContinueCommand = createFileDoctorCommand("rule", "rulePath", () => doctorContinueRule());

const doctorDroidCommand = createDoctorCommand((args) => doctorDroidHook(undefined, { local: args.local }), (report) => {
  process.stdout.write(`settings path: ${report.settingsPath}\n`);
  process.stdout.write(`health: ${report.status}\n`);
  process.stdout.write(`expected command: ${report.expectedCommand}\n`);
  if (report.detectedCommand) {
    process.stdout.write(`configured command: ${report.detectedCommand}\n`);
  }
  writeDoctorList("issues", report.issues);
  writeDoctorList("advisories", report.advisories);
  writeDoctorList("missing paths", report.missingPaths);
  process.stdout.write(`repair: ${report.fixCommand}\n`);
});

export const doctorCommands: ReadonlyMap<string, HostCommandHandler> = new Map<string, HostCommandHandler>([
  ["hooks", doctorHooksCommand],
  ["adal", doctorAdalCommand],
  ["aether", doctorAetherCommand],
  ["aider", doctorAiderCommand],
  ["aictl", doctorAictlCommand],
  ["ai-memory-protocol", doctorAiMemoryProtocolCommand],
  ["aimemoryprotocol", doctorAiMemoryProtocolCommand],
  ["agent-layer", doctorAgentLayerCommand],
  ["agentinit", doctorAgentinitCommand],
  ["agent-init", doctorAgentinitCommand],
  ["agentlink", doctorAgentlinkCommand],
  ["agentloom", doctorAgentloomCommand],
  ["agents-cli", doctorAgentsCliCommand],
  ["agents-md", doctorAgentsMdCommand],
  ["agentsmd", doctorAgentsMdCommand],
  ["agentsge", doctorAgentsgeCommand],
  ["agentsmesh", doctorAgentsmeshCommand],
  ["amazon-q", doctorAmazonQCommand],
  ["atomcode", doctorAtomCodeCommand],
  ["amp", doctorAmpCommand],
  ["antigravity", doctorAntigravityCommand],
  ["anywhere-agents", doctorAnywhereAgentsCommand],
  ["augment", doctorAugmentCommand],
  ["avante", doctorAvanteCommand],
  ["baz", doctorBazCommand],
  ["bito", doctorBitoCommand],
  ["blackbox", doctorBlackboxCommand],
  ["blocks", doctorBlocksCommand],
  ["clawdbot", doctorClawdbotCommand],
  ["bob", doctorBobCommand],
  ["builder", doctorBuilderCommand],
  ["charlie", doctorCharlieCommand],
  ["codex", doctorCodexCommand],
  ["omo", doctorOmoCommand],
  ["pi", doctorPiCommand],
  ["pi-go", doctorPiGoCommand],
  ["pigo", doctorPiGoCommand],
  ["mimo-code", doctorMimoCodeCommand],
  ["opencode", doctorOpencodeCommand],
  ["deveco", doctorDevEcoCommand],
  ["opencode-v2", doctorOpencodeV2Command],
  ["plandex", doctorPlandexCommand],
  ["ante", doctorAnteCommand],
  ["qoder", doctorQoderCommand],
  ["qoder-cli", doctorQoderCliCommand],
  ["snow-cli", doctorSnowCliCommand],
  ["replit", doctorReplitCommand],
  ["replit-agent", doctorReplitCommand],
  ["qwen-code", doctorQwenCodeCommand],
  ["muse-code", doctorMuseCodeCommand],
  ["qwenwork", doctorQwenWorkCommand],
  ["paimon", doctorPaimonCommand],
  ["mister-morph", doctorMisterMorphCommand],
  ["shelley", doctorShelleyCommand],
  ["qoderwork", doctorQoderWorkCommand],
  ["command-code", doctorCommandCodeCommand],
  ["commandcode", doctorCommandCodeCommand],
  ["craft-agents", doctorCraftAgentsCommand],
  ["crush", doctorCrushCommand],
  ["cursor", doctorCursorCommand],
  ["deepagents", doctorDeepagentsCommand],
  ["devin", doctorDevinCommand],
  ["dot-agents", doctorDotAgentsCommand],
  ["docker-agent", doctorDockerAgentCommand],
  ["dockeragent", doctorDockerAgentCommand],
  ["cagent", doctorDockerAgentCommand],
  ["copilot-agent", doctorCopilotAgentCommand],
  ["eca", doctorEcaCommand],
  ["nanobot", doctorNanobotCommand],
  ["elyra", doctorElyraCommand],
  ["firebase-studio", doctorFirebaseStudioCommand],
  ["forgecode", doctorForgecodeCommand],
  ["forge-code", doctorForgecodeCommand],
  ["codely-cli", doctorCodelyCliCommand],
  ["gemini-cli", doctorGeminiCliCommand],
  ["gitlab-duo", doctorGitlabDuoCommand],
  ["grok-cli", doctorGrokCliCommand],
  ["gptme", doctorGptmeCommand],
  ["jean2", doctorJean2Command],
  ["grok-build", doctorGrokBuildCommand],
  ["fx", doctorFxCommand],
  ["grok-bot", doctorGrokBotCommand],
  ["grokbot", doctorGrokBotCommand],
  ["goose", doctorGooseCommand],
  ["greptile", doctorGreptileCommand],
  ["qodo", doctorQodoCommand],
  ["coderabbit", doctorCoderabbitCommand],
  ["jetbrains-ai", doctorJetbrainsAiCommand],
  ["junie", doctorJunieCommand],
  ["jules", doctorJulesCommand],
  ["leanctl", doctorLeanctlCommand],
  ["kimi", doctorKimiCommand],
  ["localcode", doctorLocalcodeCommand],
  ["local-code", doctorLocalcodeCommand],
  ["openhands", doctorOpenhandsCommand],
  ["openwebui", doctorOpenwebuiCommand],
  ["mcp-agent", doctorMcpAgentCommand],
  ["mcpagent", doctorMcpAgentCommand],
  ["miniq", doctorMiniQCommand],
  ["mini-swe-agent", doctorMiniSweAgentCommand],
  ["mini-sweagent", doctorMiniSweAgentCommand],
  ["swe-agent", doctorSweAgentCommand],
  ["sweagent", doctorSweAgentCommand],
  ["stagewise", doctorStagewiseCommand],
  ["open-interpreter", doctorOpenInterpreterCommand],
  ["openinterpreter", doctorOpenInterpreterCommand],
  ["vscode-copilot", doctorVscodeCopilotCommand],
  ["zed", doctorZedCommand],
  ["zencoder", doctorZencoderCommand],
  ["roo", doctorRooCommand],
  ["rovo", doctorRovoCommand],
  ["rovo-dev", doctorRovoCommand],
  ["ruler", doctorRulerCommand],
  ["tabnine", doctorTabnineCommand],
  ["tabby", doctorTabbyCommand],
  ["trae", doctorTraeCommand],
  ["uipath", doctorUipathCommand],
  ["kilo", doctorKiloCommand],
  ["mistral-vibe", doctorMistralVibeCommand],
  ["mistralvibe", doctorMistralVibeCommand],
  ["mux", doctorMuxCommand],
  ["novakit", doctorNovakitCommand],
  ["knowns", doctorKnownsCommand],
  ["ona", doctorOnaCommand],
  ["warp", doctorWarpCommand],
  ["kiro", doctorKiroCommand],
  ["windsurf", doctorWindsurfCommand],
  ["copilot-cli", doctorCopilotCliCommand],
  ["claude-code", doctorClaudeCodeCommand],
  ["cline", doctorClineCommand],
  ["codebuff", doctorCodebuffCommand],
  ["codeant", doctorCodeantCommand],
  ["codegen", doctorCodegenCommand],
  ["coder-agents", doctorCoderAgentsCommand],
  ["coderagents", doctorCoderAgentsCommand],
  ["empryo", doctorEmpryoCommand],
  ["soulforge", doctorEmpryoCommand],
  ["codebuddy", doctorCodebuddyCommand],
  ["zcode", doctorZCodeCommand],
  ["continue", doctorContinueCommand],
  ["droid", doctorDroidCommand],
]);
