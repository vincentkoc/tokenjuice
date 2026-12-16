import { compactBashResult } from "./compact-bash-result.js";

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function incomplete(value: Record<string, unknown>): boolean {
  return value.signal !== undefined || value.killed !== undefined || value.shellID !== undefined
    || value.pid !== undefined || value.fullOutputPath !== undefined || value.timeout === true
    || (value.truncated !== undefined && value.truncated !== false)
    || (value.exit !== undefined && value.exit !== 0)
    || (value.exitCode !== undefined && value.exitCode !== 0)
    || (value.status !== undefined && value.status !== "completed");
}

function completedShell(output: Record<string, unknown>, metadata: unknown): boolean {
  if (incomplete(output) || (record(metadata) && incomplete(metadata))) return false;
  // V2.5 moves completion and truncation into metadata and uses exitCode in output.
  if ("exitCode" in output) {
    return output.exitCode === 0 && record(metadata) && metadata.status === "completed"
      && metadata.exit === 0 && metadata.truncated === false;
  }
  return output.status === "completed" && output.exit === 0 && output.truncated === false;
}

/** V2 shell results have both structured output and model-facing content. */
export async function compactOpenCodeV2Result(event: unknown): Promise<Record<string, unknown> | undefined> {
  if (!record(event) || event.tool !== "shell" || event.status !== "completed" || event.codemode === true
    || !record(event.input) || typeof event.input.command !== "string" || event.input.background === true
    || !record(event.result) || !record(event.result.output)) return undefined;
  const result = event.result;
  const output = event.result.output;
  if (typeof output.output !== "string" || !completedShell(output, result.metadata)) return undefined;
  const content = result.content;
  if (!Array.isArray(content) || content.length !== 1 || !record(content[0])
    || content[0].type !== "text" || content[0].text !== output.output) return undefined;
  const outcome = await compactBashResult({
    source: "opencode", command: event.input.command, visibleText: output.output, exitCode: 0,
    // The plugin instance directory is not the session's execution directory.
    inspectionPolicy: "skip-all", skipCommandNames: ["tokenjuice"],
    genericFallbackMinSavedChars: 120, genericFallbackMaxRatio: 0.75,
    skipGenericFallbackForCompoundCommands: true,
    metadata: { source: "opencode-v2-tool-result" },
  });
  if (outcome.action !== "rewrite") return undefined;
  const text = outcome.result.inlineText;
  return { ...result, output: { ...output, output: text }, content: [{ ...content[0], text }] };
}
