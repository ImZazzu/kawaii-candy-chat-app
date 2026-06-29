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

  return buildVariableContextFromParts(bot, persona);
}

export function buildFirstMessageVariableContext(
  bot: VariableContextBotInput,
  persona: UserPersonaPromptInput | null
): VariableContext {
  if (persona?.name?.trim()) {
    return buildVariableContextFromParts(bot, persona);
  }

  const charName = bot.name.trim();
  return {
    char: charName,
    char_name: charName,
    user: "You",
    user_first_name: "You",
    persona_name: "You",
    char_description: bot.description?.trim() ?? "",
    char_personality: bot.systemPrompt.trim(),
    char_rules: bot.rules.trim(),
    persona_appearance: "",
    persona_personality: "",
    persona_background: "",
    persona_speaking_style: "",
    persona_pronouns: "",
  };
}

function buildVariableContextFromParts(
  bot: VariableContextBotInput,
  persona: UserPersonaPromptInput
): VariableContext {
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
