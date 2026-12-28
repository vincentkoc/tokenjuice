import { execFileSync } from "node:child_process";

const commitSha = /^[0-9a-f]{40}$/u;
const markdownPath = /^(?:(?:README|CHANGELOG)\.md|docs\/.+\.md)$/u;
const regularFileChange = /^:(?:000000|100644) (?:000000|100644) [0-9a-f]+ [0-9a-f]+ [AMD]$/u;

function git(args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

export function isDocsOnly(merge, base, head) {
  if (![merge, base, head].every((sha) => commitSha.test(sha ?? ""))) {
    return false;
  }

  try {
    // The checked-out PR merge tree is what each native job would exercise.
    const parents = git(["rev-list", "--parents", "-n", "1", "HEAD"]).trim();
    if (parents !== `${merge} ${base} ${head}`) {
      return false;
    }

    const changes = git(["diff", "--raw", "--no-renames", "-z", base, merge, "--"]);
    if (!changes || !changes.endsWith("\0")) {
      return false;
    }

    const entries = changes.slice(0, -1).split("\0");
    return entries.length % 2 === 0 && entries.every((entry, i) =>
      (i % 2 === 0 ? regularFileChange : markdownPath).test(entry),
    );
  } catch {
    // Missing objects, Git failures and oversized diffs all run the full suite.
    return false;
  }
}

if (import.meta.main) {
  const [merge, base, head] = process.argv.slice(2);
  console.log(`docs-only=${isDocsOnly(merge, base, head)}`);
}
