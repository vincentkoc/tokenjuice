import type { JsonRule } from "../types.js";

type ValidationResult = {
  ok: true;
} | {
  ok: false;
  errors: string[];
};

function hasNulByte(value: string): boolean {
  return value.includes("\0");
}

function validateSafeString(value: unknown, path: string, errors: string[], { allowEmpty = false }: { allowEmpty?: boolean } = {}): void {
  if (typeof value !== "string") {
    errors.push(`${path} must be a string`);
    return;
  }

  if (!allowEmpty && value.length === 0) {
    errors.push(`${path} must be a non-empty string`);
  }

  if (hasNulByte(value)) {
    errors.push(`${path} must not contain NUL bytes`);
  }
}

function validatePositiveInteger(value: unknown, path: string, errors: string[]): void {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    errors.push(`${path} must be a non-negative integer`);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

function validateMatch(value: unknown, path: string): string[] {
  if (!isRecord(value)) {
    return [`${path} must be an object`];
  }

  const errors: string[] = [];
  if ("toolNames" in value && !isStringArray(value.toolNames)) {
    errors.push(`${path}.toolNames must be an array of strings`);
  }
  if ("java" in value) {
    const java = value.java;
    if (!isRecord(java) || Object.keys(java).length === 0) {
      errors.push(`${path}.java must specify mainClasses or jarNames`);
    } else {
      for (const [key, names] of Object.entries(java)) {
        if (key !== "mainClasses" && key !== "jarNames") {
          errors.push(`${path}.java has unknown key ${key}`);
        } else if (!isStringArray(names) || names.length === 0) {
          errors.push(`${path}.java.${key} must be a non-empty array of names`);
        } else {
          names.forEach((name, index) => {
            const item = `${path}.java.${key}[${index}]`;
            validateSafeString(name, item, errors);
            if (/[\\/]/u.test(name)) errors.push(`${item} must be a name without a path`);
          });
        }
      }
    }
  }
  if ("argv0" in value && !isStringArray(value.argv0)) {
    errors.push(`${path}.argv0 must be an array of strings`);
  }
  if ("gitSubcommands" in value && !isStringArray(value.gitSubcommands)) {
    errors.push(`${path}.gitSubcommands must be an array of strings`);
  }
  if ("commandIncludes" in value && !isStringArray(value.commandIncludes)) {
    errors.push(`${path}.commandIncludes must be an array of strings`);
  }
  if ("commandIncludesAny" in value && !isStringArray(value.commandIncludesAny)) {
    errors.push(`${path}.commandIncludesAny must be an array of strings`);
  }
  if ("argvPrefixes" in value) {
    if (!Array.isArray(value.argvPrefixes) || value.argvPrefixes.length === 0) {
      errors.push(`${path}.argvPrefixes must be a non-empty array`);
    } else {
      value.argvPrefixes.forEach((prefix, index) => {
        const key = `${path}.argvPrefixes[${index}]`;
        if (!Array.isArray(prefix) || prefix.length === 0) {
          errors.push(`${key} must be a non-empty array`);
          return;
        }
        prefix.forEach((part, offset) => validateSafeString(part, `${key}[${offset}]`, errors));
      });
    }
  }
  if ("argvIncludes" in value) {
    if (!Array.isArray(value.argvIncludes) || !value.argvIncludes.every(isStringArray)) {
      errors.push(`${path}.argvIncludes must be an array of string arrays`);
    }
  }
  if ("argvIncludesAny" in value) {
    if (!Array.isArray(value.argvIncludesAny) || !value.argvIncludesAny.every(isStringArray)) {
      errors.push(`${path}.argvIncludesAny must be an array of string arrays`);
    }
  }
  return errors;
}

function validatePatterns(value: unknown, path: string, errors: string[]): void {
  if (!Array.isArray(value) || value.length === 0) {
    errors.push(`${path} must be a non-empty array`);
    return;
  }
  value.forEach((pattern, i) => validateSafeString(pattern, `${path}[${i}]`, errors));
}

function validatePassthrough(value: unknown): string[] {
  if (!isRecord(value) || Object.keys(value).length === 0) {
    return ["passthrough must be a non-empty object"];
  }
  const errors: string[] = [];
  for (const [key, setting] of Object.entries(value)) {
    const path = `passthrough.${key}`;
    if (key === "unlessSuccessful") {
      if (typeof setting !== "boolean") errors.push(`${path} must be a boolean`);
    } else if (key === "unlessOutputMatches") {
      validateSafeString(setting, path, errors);
    } else if (key === "flags" || key === "outputPatterns" || key === "unlessEveryLineMatches") {
      validatePatterns(setting, path, errors);
    } else {
      errors.push(`unknown property ${path}`);
    }
  }
  return errors;
}

function validateCounter(value: unknown, path: string): string[] {
  if (!isRecord(value)) {
    return [`${path} must be an object`];
  }

  const errors: string[] = [];
  validateSafeString(value.name, `${path}.name`, errors);
  validateSafeString(value.pattern, `${path}.pattern`, errors);
  if ("flags" in value) {
    validateSafeString(value.flags, `${path}.flags`, errors, { allowEmpty: true });
  }
  return errors;
}

function validateOutputMatch(value: unknown, path: string): string[] {
  if (!isRecord(value)) {
    return [`${path} must be an object`];
  }

  const errors: string[] = [];
  validateSafeString(value.pattern, `${path}.pattern`, errors);
  validateSafeString(value.message, `${path}.message`, errors);
  if ("flags" in value) {
    validateSafeString(value.flags, `${path}.flags`, errors, { allowEmpty: true });
  }
  return errors;
}

function validateOptionalStringArrayObject(
  value: unknown,
  path: string,
  keys: string[],
): string[] {
  if (!isRecord(value)) {
    return [`${path} must be an object`];
  }

  const errors: string[] = [];
  for (const key of keys) {
    if (key in value && !isStringArray(value[key])) {
      errors.push(`${path}.${key} must be an array of strings`);
    }
  }
  return errors;
}

function validateOptionalNumberObject(value: unknown, path: string, keys: string[]): string[] {
  if (!isRecord(value)) {
    return [`${path} must be an object`];
  }

  const errors: string[] = [];
  for (const key of keys) {
    if (key in value) {
      validatePositiveInteger(value[key], `${path}.${key}`, errors);
    }
  }
  return errors;
}

function validateOptionalBooleanObject(value: unknown, path: string, keys: string[]): string[] {
  if (!isRecord(value)) {
    return [`${path} must be an object`];
  }

  const errors: string[] = [];
  for (const key of keys) {
    if (key in value && typeof value[key] !== "boolean") {
      errors.push(`${path}.${key} must be a boolean`);
    }
  }
  return errors;
}

export function validateRule(raw: unknown): ValidationResult {
  if (!isRecord(raw)) {
    return {
      ok: false,
      errors: ["rule must be an object"],
    };
  }

  const errors: string[] = [];
  validateSafeString(raw.id, "id", errors);
  validateSafeString(raw.family, "family", errors);
  if ("description" in raw) {
    validateSafeString(raw.description, "description", errors, { allowEmpty: true });
  }
  if ("onEmpty" in raw) {
    validateSafeString(raw.onEmpty, "onEmpty", errors);
  }
  if ("counterSource" in raw && raw.counterSource !== "postKeep" && raw.counterSource !== "preKeep") {
    errors.push("counterSource must be one of: postKeep, preKeep");
  }
  if ("priority" in raw && (typeof raw.priority !== "number" || !Number.isFinite(raw.priority))) {
    errors.push("priority must be a finite number");
  }
  if (!("match" in raw)) {
    errors.push("match is required");
  } else {
    errors.push(...validateMatch(raw.match, "match"));
  }
  if ("passthrough" in raw) {
    errors.push(...validatePassthrough(raw.passthrough));
  }
  if ("filters" in raw) {
    errors.push(...validateOptionalStringArrayObject(raw.filters, "filters", ["skipPatterns", "keepPatterns"]));
    if (isRecord(raw.filters) && "keepOnOverflow" in raw.filters) {
      validatePatterns(raw.filters.keepOnOverflow, "filters.keepOnOverflow", errors);
    }
  }
  if ("transforms" in raw) {
    errors.push(...validateOptionalBooleanObject(raw.transforms, "transforms", [
      "stripAnsi",
      "prettyPrintJson",
      "dedupeAdjacent",
      "trimEmptyEdges",
    ]));
  }
  if ("summarize" in raw) {
    errors.push(...validateOptionalNumberObject(raw.summarize, "summarize", ["head", "tail"]));
  }
  if ("failure" in raw) {
    errors.push(...validateOptionalBooleanObject(raw.failure, "failure", ["preserveOnFailure"]));
    errors.push(...validateOptionalNumberObject(raw.failure, "failure", ["head", "tail"]));
  }
  if ("counters" in raw) {
    if (!Array.isArray(raw.counters)) {
      errors.push("counters must be an array");
    } else {
      raw.counters.forEach((counter, index) => {
        errors.push(...validateCounter(counter, `counters[${index}]`));
      });
    }
  }
  if ("matchOutput" in raw) {
    if (!Array.isArray(raw.matchOutput)) {
      errors.push("matchOutput must be an array");
    } else {
      raw.matchOutput.forEach((entry, index) => {
        errors.push(...validateOutputMatch(entry, `matchOutput[${index}]`));
      });
    }
  }

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
    };
  }

  return { ok: true };
}

export function assertValidRule(raw: unknown): asserts raw is JsonRule {
  const validation = validateRule(raw);
  if (!validation.ok) {
    throw new Error(`invalid rule:\n- ${validation.errors.join("\n- ")}`);
  }
}

