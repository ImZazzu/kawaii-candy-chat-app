export interface UserPersonaPromptInput {
  name: string;
  appearance: string;
  personality: string;
  background?: string | null;
  speakingStyle?: string | null;
  pronouns?: string | null;
}

const PERSONA_FOOTER =
  "Stay in character as this user when responding to them. Address them by name when natural.";

export function formatPersonaForPrompt(persona: UserPersonaPromptInput): string {
  const lines = [
    "[USER PERSONA]",
    `Name: ${persona.name.trim()}`,
    `Appearance: ${persona.appearance?.trim() ?? ""}`,
    `Personality: ${persona.personality?.trim() ?? ""}`,
  ];

  if (persona.background?.trim()) {
    lines.push(`Background: ${persona.background.trim()}`);
  }

  if (persona.speakingStyle?.trim()) {
    lines.push(`Speaking style: ${persona.speakingStyle.trim()}`);
  }

  if (persona.pronouns?.trim()) {
    lines.push(`Pronouns: ${persona.pronouns.trim()}`);
  }

  lines.push("", PERSONA_FOOTER);

  return lines.join("\n");
}

export function buildUserPersonaPromptSection(
  persona: UserPersonaPromptInput | null | undefined
): string | null {
  if (!persona?.name?.trim()) {
    return null;
  }

  return formatPersonaForPrompt(persona);
}

export type TruncatablePersona = UserPersonaPromptInput;

export function truncatePersonaForBudget(
  persona: TruncatablePersona,
  overflowTokens: number,
  estimateTokens: (text: string) => number
): TruncatablePersona {
  let next = { ...persona };
  let overflow = overflowTokens;

  const trimField = (field: keyof TruncatablePersona, fromEnd = true) => {
    const value = next[field];
    if (!value || typeof value !== "string" || !value.trim()) return;

    const tokens = estimateTokens(value);
    const keepBudget = Math.max(0, tokens - overflow);
    if (keepBudget >= tokens) return;

    if (keepBudget <= 0) {
      next = { ...next, [field]: "" };
      overflow -= tokens;
      return;
    }

    const ratio = keepBudget / tokens;
    const targetChars = Math.max(1, Math.floor(value.length * ratio));
    const trimmed = fromEnd ? value.slice(0, targetChars) : value.slice(value.length - targetChars);
    next = { ...next, [field]: trimmed };
    overflow = 0;
  };

  trimField("background");
  if (overflow > 0) trimField("speakingStyle");
  if (overflow > 0) trimField("pronouns");
  if (overflow > 0) trimField("personality");
  if (overflow > 0) trimField("appearance");

  return next;
}
