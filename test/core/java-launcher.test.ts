import { describe, expect, it } from "vitest";

import { matchesRule, resolveRuleMatch } from "../../src/core/classify.js";
import { validateRule } from "../../src/core/validate-rules.js";
import type { JsonRule } from "../../src/types.js";

const rule: JsonRule = {
  id: "test/java",
  family: "example",
  match: {
    toolNames: ["exec"],
    java: { mainClasses: ["tlc2.TLC", "tla2sany.SANY"], jarNames: ["tla2tools.jar"] },
  },
};

describe("Java launch targets", () => {
  it.each([
    ["java", "tlc2.TLC", "Spec"],
    ["/opt/jdk/bin/java", "-ea", "-Xmx2g", "-Xss4m", "-Dtest=true", "-cp", "lib/a.jar:lib/b.jar", "tlc2.TLC"],
    ["java", "-classpath", "lib", "tla2sany.SANY"],
    ["java", "-enableassertions", "-ea:tlc2...", "-XX:ActiveProcessorCount=2", "tlc2.TLC"],
    ["java", "-disableassertions:tlc2.TLC", "-enablesystemassertions", "tlc2.TLC"],
    ["java", "--class-path", "tools.jar", "tlc2.TLC"],
    ["java", "--class-path=lib", "-XX:+UseParallelGC", "tlc2.TLC"],
    ["java", "-jar", "/tools with spaces/tla2tools.jar", "Spec"],
    ["C:\\jdk\\java.exe", "-jar", "C:\\tla\\tla2tools.jar"],
  ])("matches %s launches", (...argv) => {
    expect(matchesRule(rule, { toolName: "exec", argv })).toBe(true);
  });

  it.each([
    ["echo", "java", "tlc2.TLC"],
    ["java", "com.example.Other", "tlc2.TLC"],
    ["java", "com.example.Other", "-jar", "tla2tools.jar"],
    ["java", "-jar", "other.jar", "tlc2.TLC"],
    ["java", "-jar", "tlc2.TLC"],
    ["java", "tla2tools.jar"],
    ["java", "-cp", "tlc2.TLC", "Other"],
    ["java", "-cp"],
    ["java", "-jar"],
    ["java", "-Dmain=tlc2.TLC", "Other"],
    ["java", "--module", "tlc2.TLC"],
    ["java", "--dry-run", "tlc2.TLC"],
    ["java", "-XX:NotAnOption", "tlc2.TLC"],
    ["java", "-XX:+PrintFlagsFinal", "tlc2.TLC"],
    ["java", "-XshowSettings", "tlc2.TLC"],
    ["java", "@args", "tlc2.TLC"],
    ["java", "-cp", "@args", "tlc2.TLC"],
    ["java", "-jar", "@options/tla2tools.jar"],
  ])("ignores unrelated or ambiguous %s arguments", (...argv) => {
    expect(matchesRule(rule, { toolName: "exec", argv })).toBe(false);
  });

  it("selects a more specific rule and preserves the original launcher arguments", () => {
    const command = 'java -cp "lib/tla tools.jar" tlc2.TLC -dump trace Spec';
    const generic = { ...rule, id: "test/all-java", match: { argv0: ["java", "java.exe", "jdk/bin/java"] } };
    const result = resolveRuleMatch({ toolName: "exec", command }, [generic, rule]);
    expect(result?.rule.id).toBe(rule.id);
    expect(result?.candidateInput.argv).toEqual(["java", "-cp", "lib/tla tools.jar", "tlc2.TLC", "-dump", "trace", "Spec"]);
    const windows = { toolName: "exec", argv: ["java.exe", "-jar", "tla2tools.jar"] };
    expect(resolveRuleMatch(windows, [generic, rule])?.rule.id).toBe(rule.id);
    expect(resolveRuleMatch(windows, [rule, { ...generic, priority: 1 }])?.rule.id).toBe(generic.id);
    expect(validateRule(rule).ok).toBe(true);
  });

  it("rejects empty, malformed and path-based selectors", () => {
    for (const java of [null, {}, [], { mainClass: "A" }, { mainClasses: [] }, { mainClasses: [""] },
      { jarNames: "tools.jar" }, { jarNames: [false] }, { jarNames: ["lib/a.jar"] }, { jarNames: ["lib\\a.jar"] }]) {
      expect(validateRule({ ...rule, match: { java } }).ok).toBe(false);
    }
  });
});
