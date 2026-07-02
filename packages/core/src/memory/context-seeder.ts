import { prisma } from "@kawaii/db";
import { Prisma } from "@prisma/client";
import { completeChat } from "../ai-gateway/openrouter-client";
import { buildVariableContext } from "../chat/variables";
import {
  substituteCreatorOptionalText,
  substituteCreatorText,
  substituteTriggeredLore,
} from "../chat/variables/character-text";
import type { UserPersonaPromptInput } from "../persona/prompt";
import { getMemoryPlatformConfig } from "./config";
import { matchLoreEntries } from "./lore-matcher";
import { applyExtractionResult } from "./repository";
import { memoryExtractionResultSchema } from "./schema";
import type { CharacterLoreEntry } from "@prisma/client";

const SEED_CONTEXT_SYSTEM_PROMPT = `You derive the INITIAL live scene context for a new roleplay chat. Output ONLY valid JSON matching this schema:
{
  "pinnedAdd": [],
  "pinnedUpdate": [],
  "pinnedDeactivate": [],
  "timelineAdd": [{ "eventType": "first_meeting|conflict|confession|travel|villain_intro|custom", "title": "string", "description": "string" }],
  "worldStatePatch": { "location": "string|null", "timeOfDay": "string|null", "charactersPresent": ["string"]|null, "mood": "string|null", "activeGoal": "string|null", "plotThreads": ["string"]|null },
  "characterMemoryPatch": { "relationship": "string|null", "emotionalState": "string|null", "speechNotes": "string|null", "experiences": "string|null" }
}

Rules:
- Infer only from the provided character profile, starting situation, opening messages, and stable lore
- Do not invent major facts not implied by the inputs
- Set worldStatePatch fields that are clearly established (location, mood, time, who is present)
- Set characterMemoryPatch relationship/emotionalState when implied
- timelineAdd is optional (0-2 events max for the opening beat)
- pinnedAdd must always be empty for seeding
- Keep values concise`;

function parseJsonResponse(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonText = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(jsonText);
}

export interface SeedConversationContextInput {
  conversationId: string;
  characterId: string;
  character: {
    name: string;
    description: string | null;
    systemPrompt: string;
    rules: string;
    startingSituation: string | null;
    worldInformation: string | null;
    loreEntries?: CharacterLoreEntry[];
  };
  persona: UserPersonaPromptInput;
  openingMessagesText: string;
}

function buildSeedVariableContext(input: SeedConversationContextInput) {
  return buildVariableContext({
    character: {
      name: input.character.name,
      description: input.character.description,
      systemPrompt: input.character.systemPrompt,
      rules: input.character.rules,
    },
    persona: input.persona,
  });
}

export async function seedConversationContext(input: SeedConversationContextInput): Promise<boolean> {
  const variableContext = buildSeedVariableContext(input);
  const startingSituation =
    substituteCreatorOptionalText(input.character.startingSituation ?? "", variableContext)?.trim() ||
    "";

  const config = await getMemoryPlatformConfig();
  if (!config.memoryExtractionEnabled) {
    await markConversationSeeded(input.conversationId, startingSituation);
    return false;
  }

  const matchText = [startingSituation, input.openingMessagesText].filter(Boolean).join("\n");
  const matchedLoreRaw = matchLoreEntries(matchText, input.character.loreEntries ?? [], 5);
  const matchedLore = substituteTriggeredLore(matchedLoreRaw, variableContext);

  const personality = substituteCreatorText(input.character.systemPrompt, variableContext);
  const rules = input.character.rules
    ? substituteCreatorText(input.character.rules, variableContext)
    : "";
  const worldInformation = input.character.worldInformation
    ? substituteCreatorText(input.character.worldInformation, variableContext)
    : "";

  const userContent = [
    "Character name:",
    input.character.name,
    "",
    "Description:",
    substituteCreatorOptionalText(input.character.description, variableContext)?.trim() || "—",
    "",
    "Personality:",
    personality,
    "",
    rules ? `Rules:\n${rules}` : "",
    "",
    worldInformation ? `World information (stable):\n${worldInformation}` : "",
    "",
    startingSituation ? `Starting situation:\n${startingSituation}` : "Starting situation: (none)",
    "",
    input.openingMessagesText
      ? `Opening messages:\n${input.openingMessagesText}`
      : "Opening messages: (none)",
    "",
    matchedLore.length
      ? `Relevant stable lore:\n${matchedLore.map((e) => `[${e.title}] ${e.content}`).join("\n")}`
      : "Relevant stable lore: (none)",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const raw = await completeChat(
      config.memoryExtractionModel,
      [
        { role: "system", content: SEED_CONTEXT_SYSTEM_PROMPT },
        { role: "user", content: userContent },
      ],
      { temperature: 0.1, max_tokens: 1200 }
    );

    const parsed = memoryExtractionResultSchema.parse(parseJsonResponse(raw));
    const seedResult = {
      ...parsed,
      pinnedAdd: [],
      pinnedUpdate: [],
      pinnedDeactivate: [],
    };

    await applyExtractionResult(input.conversationId, input.characterId, seedResult);
    await markConversationSeeded(input.conversationId, startingSituation);
    return true;
  } catch (err) {
    console.error("[memory] seedConversationContext failed:", err);
    await markConversationSeeded(input.conversationId, startingSituation);
    return false;
  }
}

async function markConversationSeeded(
  conversationId: string,
  startingSituation: string | null
) {
  await prisma.conversation.update({
    where: { id: conversationId },
    data: {
      contextSeededAt: new Date(),
      startingSituationSnapshot: startingSituation?.trim() || null,
    },
  });
}

export async function reseedConversationContext(conversationId: string, userId: string): Promise<boolean> {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    include: {
      character: {
        include: {
          loreEntries: { where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
        },
      },
      persona: true,
      messages: { orderBy: { createdAt: "asc" }, take: 5 },
    },
  });

  if (!conversation) throw new Error("Conversation not found");

  await prisma.conversationMemoryState.updateMany({
    where: { conversationId },
    data: { worldState: Prisma.JsonNull, version: { increment: 1 } },
  });
  await prisma.conversationCharacterMemory.deleteMany({ where: { conversationId } });

  const openingMessagesText = conversation.messages
    .filter((m) => m.role === "assistant")
    .map((m) => m.content)
    .join("\n\n");

  const persona = conversation.persona ?? {
    name: "You",
    appearance: "",
    personality: "",
    background: null,
    speakingStyle: null,
    pronouns: null,
  };

  return seedConversationContext({
    conversationId,
    characterId: conversation.characterId,
    character: {
      name: conversation.character.name,
      description: conversation.character.description,
      systemPrompt: conversation.character.systemPrompt,
      rules: conversation.character.rules,
      startingSituation: conversation.character.startingSituation,
      worldInformation: conversation.character.worldInformation,
      loreEntries: conversation.character.loreEntries,
    },
    persona,
    openingMessagesText,
  });
}
