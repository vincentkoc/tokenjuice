import { loadRules } from "./rules.js";
import { hasMultipleSubstantiveShellCommands } from "./command-match.js";
import { classifyExecution, resolveRuleMatch } from "./classify.js";
import { isFileContentInspectionCommand, isMachineReadableGitInspectionCommand, isRepositoryContentCommand, isVerbatimConfigInspectionCommand } from "./command-identity.js";
import { hasCustomInventoryOutput, isRepositoryInventoryCommand } from "./inventory-safety.js";
import { normalizeExecutionInput } from "./execution-input.js";
import { clampTextMiddleWithMetadata, clampTextWithMetadata, collapseRepeatedEmojiBanner, countTextChars, dedupeAdjacent, headTail, normalizeLines, pluralize, stripAnsi, trimEmptyEdges } from "./text.js";
import { storeArtifact, tryStoreArtifactMetadata } from "./artifacts.js";
import { NO_COMPACTION_METADATA, createCompactionMetadata, mergeCompactionMetadata, type CompactionMetadata } from "./compaction-metadata.js";
import { buildFailureSummary, buildNamedBuildFailureSummary } from "./failure-summary.js";
import { buildGithubActionsFailureSummary } from "./github-actions-summary.js";
import { rewriteGhLines, rewriteGitDiffLines, rewriteGitStatusLines, rewriteSearchLines } from "./reduce-formatters.js";
import { buildInspectionSummary } from "./reduce-inspection-summary.js";
import { compactWholeJsonText } from "./reduce-utils.js";
import { groupLeanWarnings } from "./lean-warnings.js";

import type { CompactResult, CompiledRule, ReduceOptions, ToolExecutionInput } from "../types.js";

const TINY_OUTPUT_MAX_CHARS = 240;
const SMALL_OUTPUT_PASSTHROUGH_MIN_SAVED_CHARS = 120;
const SMALL_OUTPUT_PASSTHROUGH_MAX_RATIO = 0.75;
const FAILURE_SEVERITY_FACTS = new Set(["error", "warning"]);

function buildRawText(input: ToolExecutionInput): string {
  if (input.combinedText) {
    return input.combinedText;
  }

  const stdout = input.stdout ?? "";
  const stderr = input.stderr ?? "";
  if (!stdout) {
    return stderr;
  }
  if (!stderr) {
    return stdout;
  }
  return `${stdout}\n${stderr}`;
}

function prettyPrintJsonIfPossible(text: string): string {
  const trimmed = text.trim();
  if (!(trimmed.startsWith("{") || trimmed.startsWith("["))) {
    return text;
  }

  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (typeof parsed === "object" && parsed !== null) {
      return JSON.stringify(parsed, null, 2);
    }
  } catch {
    return text;
  }

  return text;
}

function shouldPassThrough(rule: CompiledRule, input: ToolExecutionInput, plainText: string): boolean {
  const options = rule.rule.passthrough;
  if (!options) return false;
  if (options.unlessSuccessful && (input.exitCode !== 0 || input.partial || input.metadata?.tokenjuiceCaptureTruncated === true)) {
    return true;
  }
  if (options.unlessOutputMatches && !rule.compiled.requiredOutputPattern?.test(plainText)) return true;
  if (options.flags?.some((flag) => input.argv?.some((arg) => arg === flag || arg.startsWith(`${flag}=`)))) {
    return true;
  }
  const allowed = rule.compiled.allowedLinePatterns;
  if (allowed && normalizeLines(plainText).some((line) => line && !allowed.some((pattern) => pattern.test(line)))) {
    return true;
  }
  return rule.compiled.passthroughPatterns?.some((pattern) => pattern.test(plainText)) ?? false;
}

function applyRule(
  compiledRule: CompiledRule,
  input: ToolExecutionInput,
  rawText: string,
  noOmit = false,
  maxInlineChars = 1200,
): { summary: string; facts: Record<string, number>; compaction: CompactionMetadata; completeLines?: true } | undefined {
  const rule = compiledRule.rule;
  if (rule.transforms?.prettyPrintJson) {
    rawText = prettyPrintJsonIfPossible(rawText);
  }
  let lines = normalizeLines(rawText);
  const facts: Record<string, number> = {};

  if (rule.transforms?.stripAnsi) {
    lines = normalizeLines(stripAnsi(lines.join("\n")));
  }

  let rewriteCompaction: CompactionMetadata | undefined;
  if (!noOmit && rule.id === "generic/fallback") {
    const collapsed = collapseRepeatedEmojiBanner(lines);
    lines = collapsed.lines;
    rewriteCompaction = mergeCompactionMetadata(rewriteCompaction, collapsed.compaction);
  }

  const outputMatchText = trimEmptyEdges(lines).join("\n");
  const matchedOutput = compiledRule.compiled.outputMatches.find((entry) => entry.pattern.test(outputMatchText));
  if (!noOmit && input.exitCode === 0 && matchedOutput) {
    return {
      summary: matchedOutput.message,
      facts,
      compaction: matchedOutput.message === outputMatchText
        ? NO_COMPACTION_METADATA
        : createCompactionMetadata("rule-output-replacement"),
    };
  }

  const unfilteredLineCount = lines.length;
  if (!noOmit && rule.filters?.skipPatterns?.length) {
    lines = lines.filter((line) => !compiledRule.compiled.skipPatterns.some((pattern) => pattern.test(line)));
  }

  let counterLines = [...lines];

  if (!noOmit && rule.filters?.keepPatterns?.length) {
    const kept = lines.filter((line) => compiledRule.compiled.keepPatterns.some((pattern) => pattern.test(line)));
    if (kept.length > 0) {
      lines = kept;
    }
  }
  if (lines.length < unfilteredLineCount) {
    rewriteCompaction = mergeCompactionMetadata(rewriteCompaction, createCompactionMetadata("rule-line-filter"));
  }

  if (rule.transforms?.trimEmptyEdges) {
    counterLines = trimEmptyEdges(counterLines);
    lines = trimEmptyEdges(lines);
  }

  if (!noOmit && rule.transforms?.dedupeAdjacent && rule.id !== "cloud/gh") {
    counterLines = dedupeAdjacent(counterLines);
    lines = dedupeAdjacent(lines);
  }

  if (rule.id === "git/status") {
    counterLines = rewriteGitStatusLines(counterLines);
    lines = rewriteGitStatusLines(lines);
  }
  const preRewriteLines = [...lines];
  if (rule.id === "cloud/gh") {
    if (input.partial || input.metadata?.tokenjuiceCaptureTruncated === true) return undefined;
    const rewritten = rewriteGhLines(lines, input, noOmit, rule.transforms?.dedupeAdjacent);
    if (!rewritten) return undefined;
    lines = rewritten.lines;
    counterLines = lines;
    rewriteCompaction = mergeCompactionMetadata(rewriteCompaction, rewritten.compaction);
  }
  if (rule.id === "git/diff") {
    const rewritten = rewriteGitDiffLines(lines, noOmit);
    lines = rewritten.lines;
    rewriteCompaction = mergeCompactionMetadata(rewriteCompaction, rewritten.compaction);
  }

  for (const counter of compiledRule.compiled.counters) {
    const pattern = counter.pattern;
    let factLines = rule.counterSource === "preKeep" ? counterLines : rule.id === "git/diff" ? preRewriteLines : lines;
    if (rule.id === "git/diff" && (counter.name === "added line" || counter.name === "removed line")) {
      factLines = factLines.filter((line) => !line.startsWith("+++") && !line.startsWith("---"));
    }
    facts[counter.name] = factLines.filter((line) => pattern.test(line)).length;
  }

  if (!noOmit && rule.id === "formal/lean" && countTextChars(lines.join("\n")) > maxInlineChars) {
    const grouped = groupLeanWarnings(lines);
    if (grouped) {
      lines = grouped;
      rewriteCompaction = mergeCompactionMetadata(rewriteCompaction, createCompactionMetadata("rule-output-replacement"));
    }
  }

  const searchFits = rule.family === "search" && countTextChars(formatInline(
    { family: rule.family, matchedReducer: rule.id }, input, lines.join("\n"), facts, noOmit,
  )) <= maxInlineChars;
  if (rule.id === "search/rg" && !searchFits) {
    const rewritten = rewriteSearchLines(lines, noOmit);
    lines = rewritten.lines;
    rewriteCompaction = mergeCompactionMetadata(rewriteCompaction, rewritten.compaction);
  }

  if (lines.length === 0 && rule.onEmpty) {
    return {
      summary: rule.onEmpty,
      facts,
      compaction: rewriteCompaction ?? NO_COMPACTION_METADATA,
    };
  }

  const summarize = input.exitCode && input.exitCode !== 0 && rule.failure?.preserveOnFailure
    ? {
        head: rule.failure.head ?? 6,
        tail: rule.failure.tail ?? 12,
      }
    : {
        head: rule.summarize?.head ?? 6,
        tail: rule.summarize?.tail ?? 6,
      };

  const compacted = searchFits
    ? { lines, compaction: NO_COMPACTION_METADATA }
    : headTail(lines, summarize.head, summarize.tail, noOmit);
  const summary = compacted.lines.join("\n").trim();
  const priority = compiledRule.compiled.keepOnOverflow;
  if (priority?.length && !noOmit && input.exitCode === 0) {
    const fits = (text: string) => countTextChars(formatInline(
      { family: rule.family, matchedReducer: rule.id }, input, text, facts,
    )) <= maxInlineChars;
    if (compacted.compaction?.authoritative || !fits(summary)) {
      // Select from the filtered lines before head/tail can drop a verdict in the middle.
      const kept = lines.filter((line) => priority.some((pattern) => pattern.test(line)));
      const text = kept.join("\n");
      if (!text.trim() || countTextChars(text) > maxInlineChars) return undefined;
      return {
        summary: text,
        completeLines: true,
        facts,
        compaction: mergeCompactionMetadata(
          rewriteCompaction, kept.length < lines.length ? createCompactionMetadata("rule-line-filter") : undefined,
        ),
      };
    }
  }
  return {
    summary,
    facts,
    compaction: mergeCompactionMetadata(rewriteCompaction, compacted.compaction),
  };
}

function buildPassthroughText(input: ToolExecutionInput, rawText: string): string {
  const normalized = trimEmptyEdges(normalizeLines(stripAnsi(rawText))).join("\n").trim();
  if (!normalized) {
    return "(no output)";
  }

  if (input.exitCode && input.exitCode !== 0) {
    return `exit ${input.exitCode}\n${normalized}`;
  }

  return normalized;
}

function buildLiteralPassthroughText(input: ToolExecutionInput, rawText: string): string {
  const normalized = stripAnsi(rawText).trimEnd();
  if (!normalized) {
    return buildPassthroughText(input, rawText);
  }

  if (input.exitCode && input.exitCode !== 0) {
    return `exit ${input.exitCode}\n${normalized}`;
  }

  return normalized;
}

function shouldKeepSmallOutput(
  classification: { family: string },
  input: ToolExecutionInput,
  rawChars: number,
  compactChars: number,
  maxInlineChars: number,
): boolean {
  if (rawChars === 0 || rawChars > maxInlineChars || (input.exitCode ?? 0) !== 0) {
    return false;
  }
  if (!isTerseDiscoveryCommand(classification, input)) {
    return false;
  }

  const savedChars = rawChars - compactChars;
  const ratio = rawChars === 0 ? 1 : compactChars / rawChars;
  return savedChars < SMALL_OUTPUT_PASSTHROUGH_MIN_SAVED_CHARS
    || ratio > SMALL_OUTPUT_PASSTHROUGH_MAX_RATIO;
}

function isTerseDiscoveryCommand(classification: { family: string }, input: ToolExecutionInput): boolean {
  const argv = input.argv ?? [];
  if (classification.family === "git-status") {
    return argv.some((arg) => arg === "--short" || arg === "-s" || arg.startsWith("--porcelain"));
  }
  if (classification.family === "git-remote") {
    return argv.includes("-v") || argv.includes("--verbose");
  }
  if (classification.family === "git-worktree") {
    return argv.includes("--porcelain");
  }
  return false;
}

function formatInline(
  classification: { family: string; matchedReducer?: string },
  input: ToolExecutionInput,
  summary: string,
  facts: Record<string, number>,
  noOmit = false,
): string {
  const neutralizeSeverityFacts = classification.matchedReducer === "generic/fallback"
    && input.exitCode === 0;
  const factParts = Object.entries(facts)
    .filter(([, count]) => count > 0)
    .map(([name, count]) => pluralize(
      count,
      neutralizeSeverityFacts && FAILURE_SEVERITY_FACTS.has(name) ? `${name} mention` : name,
    ));

  const lines: string[] = [];
  if (input.exitCode && input.exitCode !== 0) {
    lines.push(`exit ${input.exitCode}`);
  }

  const shouldIncludeFacts = classification.family === "search"
    || (
      classification.family !== "git-status"
      && classification.family !== "help"
      && (noOmit || summary.includes("omitted"))
    )
    || (classification.family === "test-results" && (input.exitCode ?? 0) !== 0);

  if (shouldIncludeFacts && factParts.length > 0) {
    lines.push(factParts.join(", "));
  }
  lines.push(summary);
  return lines.join("\n").trim();
}

function selectInlineText(
  classification: { family: string },
  input: ToolExecutionInput,
  rawText: string,
  rawChars: number,
  compactText: string,
  maxInlineChars: number,
  compactCompaction: CompactionMetadata,
  noOmit = false,
): { text: string; compaction: CompactionMetadata } {
  const passthroughText = buildPassthroughText(input, rawText);
  const compactChars = countTextChars(compactText);
  if (noOmit) {
    return {
      text: compactText,
      compaction: compactCompaction,
    };
  }
  if (shouldKeepSmallOutput(classification, input, rawChars, compactChars, maxInlineChars)) {
    return {
      text: buildLiteralPassthroughText(input, rawText),
      compaction: NO_COMPACTION_METADATA,
    };
  }
  if (classification.family === "git-status") {
    return {
      text: compactText,
      compaction: compactCompaction,
    };
  }
  if (rawChars <= maxInlineChars && compactChars >= rawChars) {
    return {
      text: passthroughText,
      compaction: NO_COMPACTION_METADATA,
    };
  }
  const passthroughLimit = classification.family === "help" ? maxInlineChars : TINY_OUTPUT_MAX_CHARS;
  const passthroughChars = countTextChars(passthroughText);
  if (passthroughChars > passthroughLimit) {
    return {
      text: compactText,
      compaction: compactCompaction,
    };
  }
  if (passthroughChars <= compactChars) {
    return {
      text: passthroughText,
      compaction: NO_COMPACTION_METADATA,
    };
  }
  return {
    text: compactText,
    compaction: compactCompaction,
  };
}

export async function reduceExecution(input: ToolExecutionInput, opts: ReduceOptions = {}): Promise<CompactResult> {
  const rules = await loadRules(opts.cwd ? { cwd: opts.cwd } : undefined);
  return reduceExecutionWithRules(input, rules, opts);
}

export async function reduceExecutionWithRules(
  input: ToolExecutionInput,
  rules: CompiledRule[],
  opts: ReduceOptions = {},
): Promise<CompactResult> {
  const normalizedInput = normalizeExecutionInput(input);
  const rawText = buildRawText(normalizedInput);
  const plainText = stripAnsi(rawText);
  const measuredRawChars = countTextChars(plainText);
  const maxInlineChars = opts.maxInlineChars ?? 1200;
  const buildStats = (reducedChars: number): CompactResult["stats"] => ({
    rawChars: measuredRawChars,
    reducedChars,
    ratio: measuredRawChars === 0 ? 1 : reducedChars / measuredRawChars,
  });
  const multipleSubstantiveCommands = !opts.classifier && hasMultipleSubstantiveShellCommands(input);
  const resolvedMatch = opts.classifier || multipleSubstantiveCommands
    ? undefined
    : resolveRuleMatch(input, rules);
  const classification = multipleSubstantiveCommands
    ? {
        family: "generic",
        confidence: 0.2,
        matchedReducer: "generic/fallback",
      }
    : resolvedMatch?.classification
      ?? classifyExecution(input, rules, opts.classifier);
  const reducerInput = multipleSubstantiveCommands
    ? normalizedInput
    : resolvedMatch?.candidateInput ?? normalizedInput;
  const trace = opts.trace
    ? {
        ...(normalizedInput.command ? { normalizedCommand: normalizedInput.command } : {}),
        ...(normalizedInput.argv?.length ? { normalizedArgv: normalizedInput.argv } : {}),
        ...(reducerInput.command && reducerInput.command !== normalizedInput.command
          ? { reducerCommand: reducerInput.command }
          : {}),
        ...(reducerInput.argv?.length && reducerInput.argv !== normalizedInput.argv
          ? { reducerArgv: reducerInput.argv }
          : {}),
        ...(classification.matchedReducer ? { matchedReducer: classification.matchedReducer } : {}),
        family: classification.family,
      }
    : undefined;

  const needsBuildFailureSelection = (classification.matchedReducer === "task/make"
    || classification.matchedReducer === "devops/docker-build") && reducerInput.exitCode !== 0;
  const buildFailure = needsBuildFailureSelection && !opts.raw
    ? buildNamedBuildFailureSummary(reducerInput.exitCode, rawText, maxInlineChars, opts.noOmit)
    : null;
  const matchedRule = resolvedMatch?.rule
    ?? rules.find((rule) => rule.rule.id === classification.matchedReducer)
    ?? rules.find((rule) => rule.rule.id === "generic/fallback");
  const hasNulOutput = rawText.includes("\0");
  const requiresVerbatimOutput = (matchedRule && shouldPassThrough(matchedRule, reducerInput, plainText))
    || isMachineReadableGitInspectionCommand(input, hasNulOutput)
    || (hasNulOutput && isRepositoryInventoryCommand(reducerInput))
    || hasCustomInventoryOutput(normalizedInput)
    || (!multipleSubstantiveCommands && (isRepositoryContentCommand(input) || isVerbatimConfigInspectionCommand(input)))
    || (needsBuildFailureSelection && !buildFailure);
  if (opts.raw || requiresVerbatimOutput) return verbatimResult();

  async function verbatimResult(): Promise<CompactResult> {
    const rawRef = opts.store
      ? await storeArtifact(
          {
            input: normalizedInput,
            rawText,
            classification,
            ...(opts.recordStats !== undefined ? { recordStats: opts.recordStats } : {}),
            stats: {
              rawChars: measuredRawChars,
              reducedChars: measuredRawChars,
              ratio: 1,
            },
          },
          opts.storeDir,
        )
      : undefined;
    if (!opts.store && opts.recordStats) {
      await tryStoreArtifactMetadata(
        {
          input: normalizedInput,
          rawText,
          classification,
          stats: {
            rawChars: measuredRawChars,
            reducedChars: measuredRawChars,
            ratio: 1,
          },
        },
        opts.storeDir,
      );
    }

    return {
      inlineText: rawText,
      compaction: NO_COMPACTION_METADATA,
      ...(trace ? { trace } : {}),
      ...(rawRef ? { rawRef } : {}),
      stats: {
        rawChars: measuredRawChars,
        reducedChars: measuredRawChars,
        ratio: 1,
      },
      classification,
    };
  }

  const inspectionSummary = multipleSubstantiveCommands
    ? null
    : buildInspectionSummary(input, rawText, opts.noOmit);
  if (inspectionSummary) {
    const summaryText = inspectionSummary.lines.join("\n").trim();
    const selectedText = clampTextMiddleWithMetadata(summaryText, maxInlineChars, opts.noOmit);
    const reducedChars = countTextChars(selectedText.text);
    const summaryClassification = {
      family: "structured-summary",
      confidence: 0.9,
      matchedReducer: inspectionSummary.matchedReducer,
    };
    const stats = {
      rawChars: measuredRawChars,
      reducedChars,
      ratio: measuredRawChars === 0 ? 1 : reducedChars / measuredRawChars,
    };
    const rawRef = opts.store
      ? await storeArtifact(
          {
            input: normalizedInput,
            rawText,
            classification: summaryClassification,
            ...(opts.recordStats !== undefined ? { recordStats: opts.recordStats } : {}),
            stats,
          },
          opts.storeDir,
        )
      : undefined;

    if (!opts.store && opts.recordStats) {
      await tryStoreArtifactMetadata(
        {
          input: normalizedInput,
          rawText,
          classification: summaryClassification,
          stats,
        },
        opts.storeDir,
      );
    }

    return {
      inlineText: selectedText.text,
      previewText: summaryText,
      compaction: mergeCompactionMetadata(inspectionSummary.compaction, selectedText.compaction),
      ...(trace ? { trace } : {}),
      ...(rawRef ? { rawRef } : {}),
      stats,
      classification: summaryClassification,
    };
  }

  if (classification.matchedReducer === "generic/fallback" && isFileContentInspectionCommand(normalizedInput)) {
    if (!opts.store && opts.recordStats) {
      await tryStoreArtifactMetadata(
        {
          input: normalizedInput,
          rawText,
          classification,
          stats: {
            rawChars: measuredRawChars,
            reducedChars: measuredRawChars,
            ratio: 1,
          },
        },
        opts.storeDir,
      );
    }

    return {
      inlineText: rawText,
      compaction: NO_COMPACTION_METADATA,
      ...(trace ? { trace } : {}),
      stats: {
        rawChars: measuredRawChars,
        reducedChars: measuredRawChars,
        ratio: 1,
      },
      classification,
    };
  }

  if (!matchedRule) {
    throw new Error("missing generic fallback rule");
  }

  const failureSummary = buildFailure ?? (classification.matchedReducer === "generic/fallback"
    ? buildGithubActionsFailureSummary(reducerInput, rawText, opts.noOmit)
      ?? buildFailureSummary(reducerInput, rawText, maxInlineChars, opts.noOmit)
    : null);
  if (failureSummary) {
    const inlineText = clampTextMiddleWithMetadata(failureSummary.text, maxInlineChars, opts.noOmit);
    const reducedChars = countTextChars(inlineText.text);
    const stats = {
      rawChars: measuredRawChars,
      reducedChars,
      ratio: measuredRawChars === 0 ? 1 : reducedChars / measuredRawChars,
    };
    const rawRef = opts.store
      ? await storeArtifact(
          {
            input: normalizedInput,
            rawText,
            classification,
            ...(opts.recordStats !== undefined ? { recordStats: opts.recordStats } : {}),
            stats,
          },
          opts.storeDir,
        )
      : undefined;

    if (!opts.store && opts.recordStats) {
      await tryStoreArtifactMetadata(
        {
          input: normalizedInput,
          rawText,
          classification,
          stats,
        },
        opts.storeDir,
      );
    }

    return {
      inlineText: inlineText.text,
      previewText: failureSummary.text,
      compaction: mergeCompactionMetadata(failureSummary.compaction, inlineText.compaction),
      ...(trace ? { trace } : {}),
      ...(rawRef ? { rawRef } : {}),
      stats,
      classification,
    };
  }

  if (classification.matchedReducer === "generic/fallback") {
    const exitPrefix = reducerInput.exitCode && reducerInput.exitCode !== 0 ? `exit ${reducerInput.exitCode}\n` : "";
    const jsonBudget = Math.max(0, maxInlineChars - countTextChars(exitPrefix));
    const jsonOutput = compactWholeJsonText(rawText, jsonBudget, opts.noOmit);
    if (jsonOutput) {
      const inlineText = `${exitPrefix}${jsonOutput.text}`;
      const reducedChars = countTextChars(inlineText);
      const jsonClassification = {
        family: "structured-json",
        confidence: 0.9,
        matchedReducer: "generic/json",
        ...(classification.matchedVia ? { matchedVia: classification.matchedVia } : {}),
        ...(classification.matchedCommand ? { matchedCommand: classification.matchedCommand } : {}),
      };
      const stats = buildStats(reducedChars);
      const rawRef = opts.store
        ? await storeArtifact(
            {
              input: normalizedInput,
              rawText,
              classification: jsonClassification,
              ...(opts.recordStats !== undefined ? { recordStats: opts.recordStats } : {}),
              stats,
            },
            opts.storeDir,
          )
        : undefined;

      if (!opts.store && opts.recordStats) {
        await tryStoreArtifactMetadata(
          {
            input: normalizedInput,
            rawText,
            classification: jsonClassification,
            stats,
          },
          opts.storeDir,
        );
      }

      return {
        inlineText,
        ...(jsonOutput.compaction ? { compaction: jsonOutput.compaction } : {}),
        ...(trace ? { trace: { ...trace, matchedReducer: jsonClassification.matchedReducer, family: jsonClassification.family } } : {}),
        ...(rawRef ? { rawRef } : {}),
        stats,
        classification: jsonClassification,
      };
    }
  }

  const reduced = applyRule(matchedRule, reducerInput, rawText, opts.noOmit, maxInlineChars);
  if (!reduced) return verbatimResult();
  const { summary, facts, compaction } = reduced;
  const compactText = formatInline(
    classification,
    reducerInput,
    summary || "(no output)",
    facts,
    opts.noOmit,
  );
  const selectedText = reduced.completeLines
    ? { text: summary, compaction }
    : selectInlineText(classification, reducerInput, rawText, measuredRawChars, compactText, maxInlineChars, compaction, opts.noOmit);
  // Clipping an unused-variable list can split a location from its suggested rename.
  if (matchedRule.rule.id === "formal/lean" && !opts.noOmit && countTextChars(selectedText.text) > maxInlineChars) {
    return verbatimResult();
  }
  const clamp = classification.family === "help" || selectedText.text.includes("\n") ? clampTextMiddleWithMetadata : clampTextWithMetadata;
  const inlineText = clamp(selectedText.text, maxInlineChars, opts.noOmit);
  const reducedChars = countTextChars(inlineText.text);
  const stats = {
    rawChars: measuredRawChars,
    reducedChars,
    ratio: measuredRawChars === 0 ? 1 : reducedChars / measuredRawChars,
  };
  const rawRef = opts.store
    ? await storeArtifact(
        {
          input: normalizedInput,
          rawText,
          classification,
          ...(opts.recordStats !== undefined ? { recordStats: opts.recordStats } : {}),
          stats,
        },
        opts.storeDir,
      )
    : undefined;

  if (!opts.store && opts.recordStats) {
    await tryStoreArtifactMetadata(
      {
        input: normalizedInput,
        rawText,
        classification,
        stats,
      },
      opts.storeDir,
    );
  }

  return {
    inlineText: inlineText.text,
    ...(summary ? { previewText: summary } : {}),
    ...(Object.keys(facts).length > 0 ? { facts } : {}),
    compaction: mergeCompactionMetadata(selectedText.compaction, inlineText.compaction),
    ...(trace ? { trace } : {}),
    ...(rawRef ? { rawRef } : {}),
    stats,
    classification,
  };
}

export async function classifyOnly(input: ToolExecutionInput, forcedRuleId?: string) {
  const rules = await loadRules();
  return classifyExecution(input, rules, forcedRuleId);
}

export async function findMatchingRule(input: ToolExecutionInput): Promise<CompiledRule | undefined> {
  const rules = await loadRules();
  return resolveRuleMatch(input, rules)?.rule;
}
