export {
  hasSequentialShellCommands,
  isCompoundShellCommand,
  splitTopLevelCommandChain,
  stripLeadingCdPrefix,
  tokenizeCommand,
} from "./command-shell.js";

export {
  deriveCommandMatchCandidates,
  getEffectiveCommandArgv,
  hasMultipleSubstantiveShellCommands,
  isSetupWrapperSegment,
  resolveEffectiveCommand,
  stripLeadingEnvAssignments,
  unwrapShellRunner,
} from "./command-match.js";

export {
  getCommandName,
  getGitSubcommand,
  isFileContentInspectionCommand,
  isRawTokenjuiceWrap,
  isRepositoryInspectionCommand,
  isVerbatimConfigInspectionCommand,
  normalizeCommandSignature,
  normalizeEffectiveCommandSignature,
} from "./command-identity.js";

export { normalizeExecutionInput } from "./execution-input.js";
