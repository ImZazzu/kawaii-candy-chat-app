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

export function substituteOptionalText(
  text: string | null | undefined,
  context: VariableContext
): string | null {
  if (!text?.trim()) {
    return text ?? null;
  }

  return substituteVariables(text, context);
}
