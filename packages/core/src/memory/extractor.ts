import { completeChat } from "../ai-gateway/openrouter-client";
import { getMemoryPlatformConfig } from "./config";
import {
  memoryExtractionResultSchema,
  type MemoryExtractionResult,
} from "./schema";
import type { WorldState } from "./types";

const EXTRACTION_SYSTEM_PROMPT = `You extract structured memory from a roleplay chat turn. Output ONLY valid JSON matching this schema:
{
  "pinnedAdd": [{ "category": "preference|relationship|promise|like_dislike|boundary|lore", "content": "string", "confidence": 0.0-1.0 }],
  "pinnedUpdate": [{ "id": "string", "content": "string" }],
  "pinnedDeactivate": ["id"],
  "timelineAdd": [{ "eventType": "first_meeting|conflict|confession|travel|villain_intro|custom", "title": "string", "description": "string" }],
  "worldStatePatch": { "location": "string|null", "timeOfDay": "string|null", "charactersPresent": ["string"]|null, "mood": "string|null", "activeGoal": "string|null", "plotThreads": ["string"]|null },
  "characterMemoryPatch": { "relationship": "string|null", "emotionalState": "string|null", "speechNotes": "string|null", "experiences": "string|null" }
}

Rules:
- Only extract facts EXPLICITLY stated or directly performed in this turn
- confidence below 0.7 means do not include in pinnedAdd
- Never invent names, places, or events not in the transcript
- Promises require explicit commitment language
- Boundaries require explicit statements about limits
- If nothing to extract, return empty arrays and null patches
- Do not overwrite existing pinned memory IDs unless correcting auto-extracted entries listed`;

function parseJsonResponse(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonText = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(jsonText);
}

export interface ExtractionInput {
  userMessage: string;
  assistantMessage: string;
  worldState: WorldState | null;
  existingPinned: { id: string; category: string; content: string }[];
  recentTimeline: { title: string; description: string }[];
}

export async function extractMemoryFromTurn(
  input: ExtractionInput
): Promise<MemoryExtractionResult | null> {
  const config = await getMemoryPlatformConfig();
  if (!config.memoryExtractionEnabled) return null;

  const combined = `${input.userMessage}\n${input.assistantMessage}`.trim();
  if (combined.length < 20) return null;

  const userContent = [
    "Current world state:",
    JSON.stringify(input.worldState ?? {}),
    "",
    "Existing pinned memories (id: content):",
    input.existingPinned.map((p) => `${p.id}: [${p.category}] ${p.content}`).join("\n") || "none",
    "",
    "Recent timeline:",
    input.recentTimeline.map((e) => `- ${e.title}: ${e.description}`).join("\n") || "none",
    "",
    "Latest turn:",
    `User: ${input.userMessage}`,
    `Assistant: ${input.assistantMessage}`,
  ].join("\n");

  try {
    const raw = await completeChat(
      config.memoryExtractionModel,
      [
        { role: "system", content: EXTRACTION_SYSTEM_PROMPT },
        { role: "user", content: userContent },
      ],
      { temperature: 0.1, max_tokens: 1500 }
    );

    const parsed = parseJsonResponse(raw);
    return memoryExtractionResultSchema.parse(parsed);
  } catch {
    return null;
  }
}
