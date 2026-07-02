import { prisma } from "@kawaii/db";
import { extractMemoryFromTurn } from "./extractor";
import { embedMessagePair, upsertMemoryEmbedding } from "./embeddings";
import { getMemoryPlatformConfig } from "./config";
import {
  applyExtractionResult,
  ensureMemoryState,
  getFullConversationMemory,
  updateRollingSummary,
} from "./repository";
import { mergeRollingSummary, shouldSummarize } from "./summarizer";
import type { WorldState } from "./types";
import { matchLoreEntries, getAlwaysOnCharacterContext } from "./lore-matcher";
import { retrieveRelevantMemories } from "./retrieval";
import { allocateMemoryPrompt } from "./allocator";
import { rankPinnedMemoriesForInjection } from "./pinned-ranker";
import type { CharacterLoreEntry } from "@prisma/client";
import { getPlanMemoryConfig } from "../subscriptions/plan-limits";
import {
  getExtractionPolicy,
  getPlanEnvelopeAfterSafety,
  type PlanMemoryConfig,
} from "../subscriptions/plan-memory";
import type { VariableContext } from "../chat/variables";
import {
  substituteCreatorOptionalText,
  substitutePinnedContent,
  substituteTriggeredLore,
} from "../chat/variables/character-text";

export interface MaintainMemoryInput {
  conversationId: string;
  characterId: string;
  userId: string;
  tierSlug: string;
  userMessage: string;
  assistantMessage: string;
  assistantMessageId: string;
}

export async function maintainConversationMemory(input: MaintainMemoryInput): Promise<void> {
  try {
    const platformConfig = await getMemoryPlatformConfig();
    const memoryConfig = await getPlanMemoryConfig(input.tierSlug);
    const extractionPolicy = getExtractionPolicy(memoryConfig.autoMemoryExtractionLevel);

    if (!platformConfig.memoryExtractionEnabled || !extractionPolicy.enabled) return;

    await ensureMemoryState(input.conversationId);

    const { memoryState, pinnedMemories, timelineEvents } = await getFullConversationMemory(
      input.conversationId
    );

    const extraction = await extractMemoryFromTurn(
      {
        userMessage: input.userMessage,
        assistantMessage: input.assistantMessage,
        worldState: (memoryState?.worldState as WorldState | null) ?? null,
        existingPinned: pinnedMemories
          .filter((p) => p.source === "auto")
          .map((p) => ({ id: p.id, category: p.category, content: p.content })),
        recentTimeline: timelineEvents.slice(0, 3).map((e) => ({
          title: e.title,
          description: e.description,
        })),
      },
      {
        minConfidence: extractionPolicy.minConfidence,
        allowTimeline: extractionPolicy.allowTimeline,
      }
    );

    if (extraction) {
      const timelineFiltered = extractionPolicy.allowTimeline
        ? extraction
        : { ...extraction, timelineAdd: [] };

      await applyExtractionResult(
        input.conversationId,
        input.characterId,
        timelineFiltered,
        input.assistantMessageId,
        { maxPinnedMemoriesStored: memoryConfig.maxPinnedMemoriesStored }
      );
    }

    const planEnvelope = getPlanEnvelopeAfterSafety(memoryConfig);
    const recentBudget = Math.floor(planEnvelope * 0.35);
    const summarizeThreshold =
      extractionPolicy.summarizeAggression === "high"
        ? 0.45
        : extractionPolicy.summarizeAggression === "low"
          ? 0.75
          : 0.6;

    const messages = await prisma.message.findMany({
      where: { conversationId: input.conversationId },
      orderBy: { createdAt: "asc" },
    });

    const watermarkId = memoryState?.summaryUpToMsgId;
    const watermarkIndex = watermarkId
      ? messages.findIndex((m) => m.id === watermarkId)
      : -1;
    const unsummarized =
      watermarkIndex >= 0 ? messages.slice(watermarkIndex + 1) : messages;

    if (shouldSummarize(unsummarized, recentBudget, summarizeThreshold)) {
      const summaryMessages = unsummarized.slice(0, -4);
      if (summaryMessages.length > 0) {
        const newSummary = await mergeRollingSummary(
          memoryState?.rollingSummary ?? null,
          summaryMessages.map((m) => ({ role: m.role, content: m.content }))
        );
        if (newSummary) {
          const lastSummarized = summaryMessages[summaryMessages.length - 1];
          await updateRollingSummary(input.conversationId, newSummary, lastSummarized.id);
          await upsertMemoryEmbedding({
            conversationId: input.conversationId,
            characterId: input.characterId,
            sourceType: "summary",
            sourceId: input.conversationId,
            content: newSummary,
          });
        }
      }
    }

    await embedMessagePair(
      input.conversationId,
      input.characterId,
      input.userMessage,
      input.assistantMessage,
      input.assistantMessageId
    );
  } catch (err) {
    console.error("[memory] maintainConversationMemory failed:", err);
  }
}

export async function buildMemoryContextForSend(params: {
  conversationId: string;
  characterId: string;
  userMessage: string;
  memoryConfig: PlanMemoryConfig;
  variableContext: VariableContext;
  character: {
    worldInformation?: string | null;
    characterRelationships?: string | null;
    authorsNotes?: string | null;
    jailbreakResistance?: string | null;
    loreEntries?: {
      id: string;
      title: string;
      category: string;
      content: string;
      keywords: string[];
      priority: string;
      isActive: boolean;
    }[];
  };
}) {
  const { memoryState, pinnedMemories, characterMemory } = await getFullConversationMemory(
    params.conversationId
  );

  const triggeredLoreRaw = matchLoreEntries(
    params.userMessage,
    (params.character.loreEntries ?? []) as CharacterLoreEntry[],
    params.memoryConfig.maxLorebookEntriesInjected
  );
  const triggeredLore = substituteTriggeredLore(triggeredLoreRaw, params.variableContext);

  const retrievedMemories = await retrieveRelevantMemories(
    params.conversationId,
    params.userMessage,
    params.memoryConfig.maxRetrievedMemories
  );

  const rankedPinsRaw = rankPinnedMemoriesForInjection(
    pinnedMemories.map((p) => ({
      id: p.id,
      category: p.category,
      content: p.content,
      source: p.source,
      confidence: p.confidence,
      createdAt: p.createdAt,
    })),
    params.userMessage,
    params.memoryConfig.maxPinnedMemoriesInjected
  );
  const rankedPins = substitutePinnedContent(rankedPinsRaw, params.variableContext);

  const alwaysOnRaw = getAlwaysOnCharacterContext(params.character);
  const alwaysOn = {
    worldInformation: substituteCreatorOptionalText(
      alwaysOnRaw.worldInformation,
      params.variableContext
    ),
    characterRelationships: substituteCreatorOptionalText(
      alwaysOnRaw.characterRelationships,
      params.variableContext
    ),
    authorsNotes: substituteCreatorOptionalText(alwaysOnRaw.authorsNotes, params.variableContext),
    jailbreakResistance: substituteCreatorOptionalText(
      alwaysOnRaw.jailbreakResistance,
      params.variableContext
    ),
  };

  const context = {
    worldState: (memoryState?.worldState as WorldState | null) ?? null,
    pinnedMemories: rankedPins.map((p) => ({
      category: p.category,
      content: p.content,
      source: p.source,
    })),
    characterMemory: characterMemory
      ? {
          relationship: characterMemory.relationship,
          emotionalState: characterMemory.emotionalState,
          speechNotes: characterMemory.speechNotes,
          experiences: characterMemory.experiences,
        }
      : null,
    retrievedMemories,
    triggeredLore,
    rollingSummary: memoryState?.rollingSummary ?? null,
    ...alwaysOn,
  };

  const allocated = allocateMemoryPrompt(context, params.memoryConfig);
  return { context, allocated };
}
