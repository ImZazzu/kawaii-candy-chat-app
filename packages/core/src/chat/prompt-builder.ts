import { Character } from "@prisma/client";
import { InferenceMessage } from "../ai-gateway/types";
import type { UserPersonaPromptInput } from "../persona/prompt";
import { buildUserPersonaPromptSection } from "../persona/prompt";
import { parseExampleDialogues, parseExampleDialoguesWithVariables } from "./parse-example-dialogues";
import {
  substituteCreatorOptionalText,
  substituteCreatorText,
} from "./variables/character-text";
import type { VariableContext } from "./variables";
import type { AllocatedMemoryPrompt } from "../memory/types";
import { buildMemoryPromptSections } from "../memory/prompt-sections";

export type CharacterPromptInput = Pick<
  Character,
  "name" | "description" | "systemPrompt" | "rules" | "exampleDialogues"
>;

export interface BuildChatMessagesInput {
  character: CharacterPromptInput;
  history: { role: string; content: string }[];
  userMessage: string;
  corePrompt: string;
  sfwGuardrail?: string | null;
  userPersona?: UserPersonaPromptInput | null;
  customMemory?: string | null;
  customPrompt?: string | null;
  memoryPrompt?: AllocatedMemoryPrompt | null;
  examples?: InferenceMessage[];
  variableContext?: VariableContext;
}

export function buildSystemPromptText({
  character,
  corePrompt,
  sfwGuardrail,
  userPersona,
  customMemory,
  customPrompt,
  memoryPrompt,
  variableContext,
}: {
  character: CharacterPromptInput;
  corePrompt: string;
  sfwGuardrail?: string | null;
  userPersona?: UserPersonaPromptInput | null;
  customMemory?: string | null;
  customPrompt?: string | null;
  memoryPrompt?: AllocatedMemoryPrompt | null;
  variableContext?: VariableContext;
}): string {
  const sections = [corePrompt.trim()];

  if (sfwGuardrail?.trim()) {
    sections.push("", "[SFW CONTENT POLICY]", sfwGuardrail.trim());
  }

  let personaSection = buildUserPersonaPromptSection(userPersona);
  if (personaSection && variableContext) {
    personaSection = substituteCreatorText(personaSection, variableContext);
  }
  if (personaSection) {
    sections.push("", personaSection);
  }

  const characterName = character.name.trim();
  const description = variableContext
    ? substituteCreatorOptionalText(character.description, variableContext)?.trim() || "—"
    : character.description?.trim() || "—";
  const personality = variableContext
    ? substituteCreatorText(character.systemPrompt, variableContext).trim()
    : character.systemPrompt?.trim() ?? "";
  const rules = variableContext
    ? substituteCreatorText(character.rules, variableContext).trim()
    : character.rules?.trim() ?? "";
  const memory = variableContext
    ? substituteCreatorOptionalText(customMemory, variableContext)?.trim()
    : customMemory?.trim();
  const prompt = variableContext
    ? substituteCreatorOptionalText(customPrompt, variableContext)?.trim()
    : customPrompt?.trim();

  sections.push("", "[CHARACTER]", `Name: ${characterName}`);

  sections.push(`Description: ${description}`);
  sections.push("", "[Personality]", personality);

  if (rules) {
    sections.push("", "[Behavior Rules]", rules);
  }

  if (memoryPrompt) {
    sections.push(...buildMemoryPromptSections(memoryPrompt));
  }

  if (memory) {
    sections.push("", "[Conversation Memory]", memory);
  }

  if (prompt) {
    sections.push("", "[Conversation Instructions]", prompt);
  }

  return sections.join("\n");
}

export function buildChatMessages({
  character,
  history,
  userMessage,
  corePrompt,
  sfwGuardrail,
  userPersona,
  customMemory,
  customPrompt,
  memoryPrompt,
  examples,
  variableContext,
}: BuildChatMessagesInput): InferenceMessage[] {
  const systemMessage = buildSystemPromptText({
    character,
    corePrompt,
    sfwGuardrail,
    userPersona,
    customMemory,
    customPrompt,
    memoryPrompt,
    variableContext,
  });
  const exampleMessages =
    examples ??
    (variableContext
      ? parseExampleDialoguesWithVariables(character.exampleDialogues, variableContext)
      : parseExampleDialogues(character.exampleDialogues));

  const historyMessages: InferenceMessage[] = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  return [
    { role: "system", content: systemMessage },
    ...exampleMessages,
    ...historyMessages,
    { role: "user", content: userMessage },
  ];
}

export { parseExampleDialogues };
