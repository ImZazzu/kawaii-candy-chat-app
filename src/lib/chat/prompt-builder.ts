import { Bot } from "@prisma/client";
import { InferenceMessage } from "@/lib/ai-gateway/types";
import type { UserPersonaPromptInput } from "@/lib/persona/prompt";
import { buildUserPersonaPromptSection } from "@/lib/persona/prompt";
import { parseExampleDialogues } from "./parse-example-dialogues";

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
}

export function buildSystemPromptText({
  bot,
  corePrompt,
  sfwGuardrail,
  userPersona,
  customMemory,
  customPrompt,
}: {
  bot: BotPromptInput;
  corePrompt: string;
  sfwGuardrail?: string | null;
  userPersona?: UserPersonaPromptInput | null;
  customMemory?: string | null;
  customPrompt?: string | null;
}): string {
  const sections = [corePrompt.trim()];

  if (sfwGuardrail?.trim()) {
    sections.push("", "[SFW CONTENT POLICY]", sfwGuardrail.trim());
  }

  const personaSection = buildUserPersonaPromptSection(userPersona);
  if (personaSection) {
    sections.push("", personaSection);
  }

  sections.push("", "[CHARACTER]", `Name: ${bot.name}`);

  sections.push(`Description: ${bot.description?.trim() || "—"}`);
  sections.push("", "[Personality]", bot.systemPrompt.trim());

  if (bot.rules.trim()) {
    sections.push("", "[Behavior Rules]", bot.rules.trim());
  }

  if (customMemory?.trim()) {
    sections.push("", "[Conversation Memory]", customMemory.trim());
  }

  if (customPrompt?.trim()) {
    sections.push("", "[Conversation Instructions]", customPrompt.trim());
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
}: BuildChatMessagesInput): InferenceMessage[] {
  const systemMessage = buildSystemPromptText({
    bot,
    corePrompt,
    sfwGuardrail,
    userPersona,
    customMemory,
    customPrompt,
  });
  const exampleMessages = examples ?? parseExampleDialogues(bot.exampleDialogues);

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
