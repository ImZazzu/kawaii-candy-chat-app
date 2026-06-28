import { Bot } from "@prisma/client";
import { InferenceMessage } from "@/lib/ai-gateway/types";
import type { UserPersonaPromptInput } from "@/lib/persona/prompt";
import { buildUserPersonaPromptSection } from "@/lib/persona/prompt";
import { parseExampleDialogues, parseExampleDialoguesWithVariables } from "./parse-example-dialogues";
import {
  substituteOptionalText,
  substituteVariables,
  type VariableContext,
} from "./variables";

export type BotPromptInput = Pick<
  Bot,
  "name" | "description" | "systemPrompt" | "rules" | "exampleDialogues"
>;

export interface BuildChatMessagesInput {
  bot: BotPromptInput;
  history: { role: string; content: string }[];
  userMessage: string;
  corePrompt: string;
  sfwGuardrail?: string | null;
  userPersona?: UserPersonaPromptInput | null;
  customMemory?: string | null;
  customPrompt?: string | null;
  examples?: InferenceMessage[];
  variableContext?: VariableContext;
}

export function buildSystemPromptText({
  bot,
  corePrompt,
  sfwGuardrail,
  userPersona,
  customMemory,
  customPrompt,
  variableContext,
}: {
  bot: BotPromptInput;
  corePrompt: string;
  sfwGuardrail?: string | null;
  userPersona?: UserPersonaPromptInput | null;
  customMemory?: string | null;
  customPrompt?: string | null;
  variableContext?: VariableContext;
}): string {
  const sections = [corePrompt.trim()];

  if (sfwGuardrail?.trim()) {
    sections.push("", "[SFW CONTENT POLICY]", sfwGuardrail.trim());
  }

  let personaSection = buildUserPersonaPromptSection(userPersona);
  if (personaSection && variableContext) {
    personaSection = substituteVariables(personaSection, variableContext);
  }
  if (personaSection) {
    sections.push("", personaSection);
  }

  const botName = bot.name.trim();
  const description = variableContext
    ? substituteOptionalText(bot.description, variableContext)?.trim() || "—"
    : bot.description?.trim() || "—";
  const personality = variableContext
    ? substituteVariables(bot.systemPrompt, variableContext).trim()
    : bot.systemPrompt.trim();
  const rules = variableContext
    ? substituteVariables(bot.rules, variableContext).trim()
    : bot.rules.trim();
  const memory = variableContext
    ? substituteOptionalText(customMemory, variableContext)?.trim()
    : customMemory?.trim();
  const prompt = variableContext
    ? substituteOptionalText(customPrompt, variableContext)?.trim()
    : customPrompt?.trim();

  sections.push("", "[CHARACTER]", `Name: ${botName}`);

  sections.push(`Description: ${description}`);
  sections.push("", "[Personality]", personality);

  if (rules) {
    sections.push("", "[Behavior Rules]", rules);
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
  bot,
  history,
  userMessage,
  corePrompt,
  sfwGuardrail,
  userPersona,
  customMemory,
  customPrompt,
  examples,
  variableContext,
}: BuildChatMessagesInput): InferenceMessage[] {
  const systemMessage = buildSystemPromptText({
    bot,
    corePrompt,
    sfwGuardrail,
    userPersona,
    customMemory,
    customPrompt,
    variableContext,
  });
  const exampleMessages =
    examples ??
    (variableContext
      ? parseExampleDialoguesWithVariables(bot.exampleDialogues, variableContext)
      : parseExampleDialogues(bot.exampleDialogues));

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
