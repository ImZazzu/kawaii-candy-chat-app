import { completeChat } from "../../ai-gateway/openrouter-client";
import { getMemoryPlatformConfig } from "../../memory/config";
import { generatedLoreResultSchema, loreExtractionResultSchema } from "../../memory/schema";

const GENERATE_LORE_SYSTEM = `You generate lorebook entries for an AI roleplay character.
Output ONLY valid JSON: { "entries": [{ "title": "string", "category": "location|character|item|world_rule|organization|other", "content": "string", "keywords": ["string"], "priority": "low|medium|high", "confidence": 0.0-1.0 }] }
Create 3-8 entries covering hometown, relationships, items, organizations, rules. Only use details from the character profile or reasonable inference.`;

const EXTRACT_LORE_SYSTEM = `You extract lore-worthy facts from a roleplay conversation transcript.
Output ONLY valid JSON: { "suggestions": [{ "title": "string", "category": "string", "content": "string", "keywords": ["string"], "priority": "low|medium|high", "confidence": 0.0-1.0 }] }
Only include facts explicitly established in the transcript. confidence below 0.7 should be omitted.`;

function parseJsonResponse(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonText = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(jsonText);
}

export async function generateLoreFromCharacter(profile: {
  name: string;
  description?: string | null;
  systemPrompt: string;
  startingSituation?: string | null;
  rules?: string | null;
}) {
  const config = await getMemoryPlatformConfig();
  const userContent = [
    `Name: ${profile.name}`,
    profile.description ? `Description: ${profile.description}` : "",
    profile.startingSituation ? `Starting situation: ${profile.startingSituation}` : "",
    `Personality: ${profile.systemPrompt}`,
    profile.rules ? `Rules: ${profile.rules}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const raw = await completeChat(
    config.memoryExtractionModel,
    [
      { role: "system", content: GENERATE_LORE_SYSTEM },
      { role: "user", content: userContent },
    ],
    { temperature: 0.4, max_tokens: 2500 }
  );

  const parsed = generatedLoreResultSchema.parse(parseJsonResponse(raw));
  return parsed.entries.filter((e) => e.confidence >= 0.7);
}

export async function extractLoreFromConversation(messages: { role: string; content: string }[]) {
  const config = await getMemoryPlatformConfig();
  const transcript = messages
    .slice(-80)
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n\n");

  const raw = await completeChat(
    config.memoryExtractionModel,
    [
      { role: "system", content: EXTRACT_LORE_SYSTEM },
      { role: "user", content: transcript },
    ],
    { temperature: 0.2, max_tokens: 2000 }
  );

  const parsed = loreExtractionResultSchema.parse(parseJsonResponse(raw));
  return parsed.suggestions.filter((s) => s.confidence >= 0.7);
}
