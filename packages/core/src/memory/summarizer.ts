import { completeChat } from "../ai-gateway/openrouter-client";
import { getMemoryPlatformConfig } from "./config";
import { MEMORY_LIMITS } from "./types";
import { truncateTextToTokenBudget, estimateMessagesTokens } from "../chat/token-estimator";

const SUMMARY_SYSTEM_PROMPT = `You merge conversation history into a concise rolling summary for an AI roleplay character.
Preserve: names, relationships, promises, locations, emotional beats, unresolved plot threads.
Do not invent events. Write in past tense, third person. Max 800 tokens equivalent.`;

export async function mergeRollingSummary(
  existingSummary: string | null,
  messages: { role: string; content: string }[]
): Promise<string | null> {
  if (messages.length === 0) return existingSummary;

  const config = await getMemoryPlatformConfig();
  const transcript = messages
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n\n");

  const userContent = [
    existingSummary ? `Existing summary:\n${existingSummary}` : "No existing summary.",
    "",
    "New messages to incorporate:",
    transcript,
  ].join("\n");

  try {
    const raw = await completeChat(
      config.memoryExtractionModel,
      [
        { role: "system", content: SUMMARY_SYSTEM_PROMPT },
        { role: "user", content: userContent },
      ],
      { temperature: 0.3, max_tokens: 1200 }
    );

    return truncateTextToTokenBudget(raw.trim(), MEMORY_LIMITS.maxSummaryTokens) || null;
  } catch {
    return existingSummary;
  }
}

export function shouldSummarize(
  unsummarizedMessages: { role: string; content: string }[],
  recentMessageBudget: number,
  thresholdRatio = 0.6
): boolean {
  if (unsummarizedMessages.length < 6) return false;
  const used = estimateMessagesTokens(unsummarizedMessages);
  return used > recentMessageBudget * thresholdRatio;
}
