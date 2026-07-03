import type { UserPersonaPromptInput } from "../../persona/prompt";
import { PersonaRequiredError } from "./errors";

export type VariableContext = Record<string, string>;

export interface VariableContextCharacterInput {
  name: string;
  description?: string | null;
  systemPrompt: string;
  rules: string;
}

export interface BuildVariableContextInput {
  character: VariableContextCharacterInput;
  persona: UserPersonaPromptInput;
}

function firstNameFromDisplayName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  return trimmed.split(/\s+/)[0] ?? "";
}

export function buildVariableContext({ character, persona }: BuildVariableContextInput): VariableContext {
  if (!persona.name?.trim()) {
    throw new PersonaRequiredError();
  }

  return buildVariableContextFromParts(character, persona);
}

export function buildFirstMessageVariableContext(
  character: VariableContextCharacterInput,
  persona: UserPersonaPromptInput | null
): VariableContext {
  if (persona?.name?.trim()) {
    return buildVariableContextFromParts(character, persona);
  }

  const charName = character.name.trim();
  return {
    char: charName,
    char_name: charName,
    user: "You",
    user_first_name: "You",
    persona_name: "You",
    char_description: character.description?.trim() ?? "",
    char_personality: character.systemPrompt.trim(),
    char_rules: character.rules.trim(),
    persona_appearance: "",
    persona_personality: "",
    persona_background: "",
    persona_speaking_style: "",
    persona_pronouns: "",
  };
}

function buildVariableContextFromParts(
  character: VariableContextCharacterInput,
  persona: UserPersonaPromptInput
): VariableContext {
  const charName = character.name.trim();
  const userName = persona.name.trim();
  const charDescription = character.description?.trim() ?? "";
  const charPersonality = character.systemPrompt.trim();
  const charRules = character.rules.trim();

  return {
    char: charName,
    char_name: charName,
    user: userName,
    user_first_name: firstNameFromDisplayName(userName),
    persona_name: userName,
    char_description: charDescription,
    char_personality: charPersonality,
    char_rules: charRules,
    persona_appearance: persona.appearance?.trim() ?? "",
    persona_personality: persona.personality?.trim() ?? "",
    persona_background: persona.background?.trim() ?? "",
    persona_speaking_style: persona.speakingStyle?.trim() ?? "",
    persona_pronouns: persona.pronouns?.trim() ?? "",
  };
}
