import type { VariableContext } from "./context";

const PLACEHOLDER_PATTERN = /\{\{([a-z0-9_]+)\}\}/gi;

export function substituteVariables(text: string, context: VariableContext): string {
  if (!text) return text;

  return text.replace(PLACEHOLDER_PATTERN, (match, rawKey: string) => {
    const key = rawKey.toLowerCase();
    if (!(key in context)) {
      return match;
    }

    return context[key];
  });
}

export function substituteVariablesDeep(
  text: string,
  context: VariableContext,
  maxPasses = 3
): string {
  if (!text) return text;

  let result = text;
  for (let pass = 0; pass < maxPasses; pass++) {
    const next = substituteVariables(result, context);
    if (next === result) break;
    result = next;
  }
  return result;
}

export function substituteOptionalText(
  text: string | null | undefined,
  context: VariableContext
): string | null {
  if (!text?.trim()) {
    return text ?? null;
  }

  return substituteVariables(text, context);
}

export function substituteOptionalTextDeep(
  text: string | null | undefined,
  context: VariableContext,
  maxPasses = 3
): string | null {
  if (!text?.trim()) {
    return text ?? null;
  }

  return substituteVariablesDeep(text, context, maxPasses);
}
