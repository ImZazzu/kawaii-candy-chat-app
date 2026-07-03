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
- When characters move to a new place, update worldStatePatch.location immediately
- When scene atmosphere or tension shifts, update worldStatePatch.mood (short phrase, e.g. "tense", "playful")
- When a character states or pursues a new intention, plan, or objective, update worldStatePatch.activeGoal
- When the scene time changes, update worldStatePatch.timeOfDay
- Put the character's felt emotion in characterMemoryPatch.emotionalState; put overall scene tone in worldStatePatch.mood
- Include worldStatePatch on most turns when mood, goal, location, time, or present characters change
- Prefer patching world state over adding pinned memories for transient scene details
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

export interface ExtractionOptions {
  minConfidence?: number;
  allowTimeline?: boolean;
}

export async function extractMemoryFromTurn(
  input: ExtractionInput,
  options?: ExtractionOptions
): Promise<MemoryExtractionResult | null> {
  const config = await getMemoryPlatformConfig();
  if (!config.memoryExtractionEnabled) return null;

  const minConfidence = options?.minConfidence ?? 0.7;
  const systemPrompt = EXTRACTION_SYSTEM_PROMPT.replace(
    "confidence below 0.7",
    `confidence below ${minConfidence}`
  );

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
    `Character: ${input.assistantMessage}`,
  ].join("\n");

  try {
    const raw = await completeChat(
      config.memoryExtractionModel,
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      { temperature: 0.1, max_tokens: 1500 }
    );

    const parsed = parseJsonResponse(raw);
    const result = memoryExtractionResultSchema.parse(parsed);
    return {
      ...result,
      pinnedAdd: result.pinnedAdd.filter((p) => p.confidence >= minConfidence),
      timelineAdd: options?.allowTimeline === false ? [] : result.timelineAdd,
    };
  } catch {
    return null;
  }
}
