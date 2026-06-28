import type { UserPersonaPromptInput } from "@/lib/persona/prompt";
import { PersonaRequiredError } from "./errors";

export type VariableContext = Record<string, string>;

export interface VariableContextBotInput {
  name: string;
  description?: string | null;
  systemPrompt: string;
  rules: string;
}

export interface BuildVariableContextInput {
  bot: VariableContextBotInput;
  persona: UserPersonaPromptInput;
}

function firstNameFromDisplayName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  return trimmed.split(/\s+/)[0] ?? "";
}

export function buildVariableContext({ bot, persona }: BuildVariableContextInput): VariableContext {
  if (!persona.name?.trim()) {
    throw new PersonaRequiredError();
  }

  const charName = bot.name.trim();
  const userName = persona.name.trim();
  const charDescription = bot.description?.trim() ?? "";
  const charPersonality = bot.systemPrompt.trim();
  const charRules = bot.rules.trim();

  return {
    char: charName,
    char_name: charName,
    user: userName,
    user_first_name: firstNameFromDisplayName(userName),
    persona_name: userName,
    char_description: charDescription,
    char_personality: charPersonality,
    char_rules: charRules,
    persona_appearance: persona.appearance.trim(),
    persona_personality: persona.personality.trim(),
    persona_background: persona.background?.trim() ?? "",
    persona_speaking_style: persona.speakingStyle?.trim() ?? "",
    persona_pronouns: persona.pronouns?.trim() ?? "",
  };
}
