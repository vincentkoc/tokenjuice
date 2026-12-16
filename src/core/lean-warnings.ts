// Keep each suggested rename on the same line as its location when paths dominate the budget.
export function groupLeanWarnings(lines: string[]): string[] | undefined {
  if (lines.length < 4 || lines.length % 2 !== 0) return undefined;

  let file: string | undefined;
  const rows: string[] = [];
  for (let i = 0; i < lines.length; i += 2) {
    const warning = /^(.+\.lean):(\d+:\d+): warning: Variable name (`[^`]+`) is not explicitly referenced\.$/u.exec(lines[i] ?? "");
    const suggestion = /^  \[apply\] (\S+)$/u.exec(lines[i + 1] ?? "");
    if (!warning || !suggestion) return undefined;
    file ??= warning[1];
    if (warning[1] !== file) return undefined;
    rows.push(`${warning[2]}: ${warning[3]} -> ${suggestion[1]}`);
  }
  return [`${file}: unused variables`, ...rows];
}
