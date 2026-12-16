import type { JsonRule } from "../types.js";

const classPathOptions = new Set(["-cp", "-classpath", "--class-path"]);
const switches = new Set([
  "-esa", "-dsa", "-enablesystemassertions", "-disablesystemassertions",
  "-server", "-client", "--enable-preview", "-XX:+UseParallelGC", "-XX:+UseG1GC",
]);
const assertions = /^-(?:ea|da|enableassertions|disableassertions)(?::[^\s:]+)?$/u;
const vmOption = /^(?:-D[^=].*|-X(?:ms|mx|ss)\d+[kKmMgGtT]?|-XX:ActiveProcessorCount=[1-9]\d*|--class-path=.+)$/u;

// Stop at the launch target. A class name later in argv could just be application data.
export function matchesJavaLauncher(argv: string[], match: NonNullable<JsonRule["match"]["java"]>): boolean {
  if (!/(?:^|[\\/])java(?:\.exe)?$/u.test(argv[0] ?? "")) return false;

  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "-jar") {
      const jar = argv[i + 1];
      if (!jar || jar.startsWith("@")) return false;
      const file = jar.split(/[\\/]/u).at(-1);
      return !!file && !!match.jarNames?.includes(file);
    }
    if (classPathOptions.has(arg)) {
      const value = argv[++i];
      if (value === undefined || value.startsWith("@")) return false;
      continue;
    }
    if (switches.has(arg) || assertions.test(arg) || vmOption.test(arg)) continue;
    if (arg.startsWith("-") || arg.startsWith("@")) return false;
    return !!match.mainClasses?.includes(arg);
  }
  return false;
}
