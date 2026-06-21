import { Bot } from "@prisma/client";
import { InferenceMessage } from "@/lib/ai-gateway/types";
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
}

function buildSystemMessage(bot: BotPromptInput, corePrompt: string): string {
  const sections = [corePrompt.trim(), "", "[CHARACTER]", `Name: ${bot.name}`];

  sections.push(`Description: ${bot.description?.trim() || "—"}`);
  sections.push("", "[Personality]", bot.systemPrompt.trim());

  if (bot.rules.trim()) {
    sections.push("", "[Behavior Rules]", bot.rules.trim());
  }

  return sections.join("\n");
}

export function buildChatMessages({
  bot,
  history,
  userMessage,
  corePrompt,
}: BuildChatMessagesInput): InferenceMessage[] {
  const systemMessage = buildSystemMessage(bot, corePrompt);
  const examples = parseExampleDialogues(bot.exampleDialogues);

  const historyMessages: InferenceMessage[] = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  return [
    { role: "system", content: systemMessage },
    ...examples,
    ...historyMessages,
    { role: "user", content: userMessage },
  ];
}
