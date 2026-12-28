import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const script = fileURLToPath(new URL("../../scripts/ci-native-scope.mjs", import.meta.url));

describe("native CI scope", () => {
  let repo: string;
  let base: string;

  function git(...args: string[]) {
    return execFileSync("git", ["-c", "user.name=Fixture", "-c", "user.email=fixture@example.com", "-c", "commit.gpgsign=false", ...args], {
      cwd: repo,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  }

  function put(path: string, content: string) {
    const fullPath = join(repo, path);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, content);
  }

  function classify(merge: string, expectedBase: string, head: string) {
    return execFileSync(process.execPath, [script, merge, expectedBase, head], { cwd: repo, encoding: "utf8" }).trim();
  }

  function commitAndMerge() {
    git("add", "--all");
    git("commit", "--allow-empty", "-m", "PR changes");
    const head = git("rev-parse", "HEAD");
    git("switch", "--detach", base);
    git("merge", "--no-ff", "-m", "PR merge", head);
    return [git("rev-parse", "HEAD"), head] as const;
  }

  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), "tokenjuice-ci-scope-"));
    git("init", "--initial-branch=main");
    put("README.md", "Original docs\n");
    put("docs/tokenjuice.jpg", "Packaged asset\n");
    put("src/code.ts", "export const version = 1;\n");
    git("add", "--all");
    git("commit", "-m", "Base");
    base = git("rev-parse", "HEAD");
  });

  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  it("skips when the PR merge changes only Markdown docs", () => {
    put("README.md", "Updated docs\n");
    put("CHANGELOG.md", "Document the readme update\n");
    put("docs/i18n/README.es.md", "New translation\n");
    const [merge, head] = commitAndMerge();
    expect(classify(merge, base, head)).toBe("docs-only=true");
  });

  it.each(["src/code.ts", "docs/tokenjuice.jpg", ".github/workflows/ci.yml", "pnpm-lock.yaml"])(
    "runs when the PR also changes %s",
    (path) => {
      put("README.md", "Updated docs\n");
      put(path, "Changed\n");
      const [merge, head] = commitAndMerge();
      expect(classify(merge, base, head)).toBe("docs-only=false");
    },
  );

  it("runs when source is moved to a docs path", () => {
    git("mv", "src/code.ts", "docs/code.md");
    const [merge, head] = commitAndMerge();
    expect(classify(merge, base, head)).toBe("docs-only=false");
  });

  it("runs when the PR identity does not match the checkout", () => {
    put("README.md", "Updated docs\n");
    const [merge, head] = commitAndMerge();
    expect(classify(merge, base, base)).toBe("docs-only=false");
    expect(classify(head, base, head)).toBe("docs-only=false");
  });

  it("runs for a PR merge with no tree changes", () => {
    const [merge, head] = commitAndMerge();
    expect(classify(merge, base, head)).toBe("docs-only=false");
  });
});
