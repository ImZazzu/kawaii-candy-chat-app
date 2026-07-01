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
import type { CharacterLoreEntry } from "@prisma/client";
import { effectiveTokenBudget } from "../chat/token-estimator";
import { getMaxContextTokensForTier } from "../subscriptions/plan-limits";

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
    const config = await getMemoryPlatformConfig();
    if (!config.memoryExtractionEnabled) return;

    await ensureMemoryState(input.conversationId);

    const { memoryState, pinnedMemories, timelineEvents } = await getFullConversationMemory(
      input.conversationId
    );

    const extraction = await extractMemoryFromTurn({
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
    });

    if (extraction) {
      await applyExtractionResult(
        input.conversationId,
        input.characterId,
        extraction,
        input.assistantMessageId
      );
    }

    const maxContext = await getMaxContextTokensForTier(input.tierSlug);
    const budget = effectiveTokenBudget(maxContext);
    const recentBudget = Math.floor(budget * 0.35);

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

    if (shouldSummarize(unsummarized, recentBudget)) {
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
  character: {
    scenario?: string | null;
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
  tierLevel: number;
}) {
  const { memoryState, pinnedMemories, characterMemory } = await getFullConversationMemory(
    params.conversationId
  );

  const triggeredLore = matchLoreEntries(
    params.userMessage,
    (params.character.loreEntries ?? []) as CharacterLoreEntry[]
  );
  const retrievedMemories = await retrieveRelevantMemories(
    params.conversationId,
    params.userMessage
  );

  const alwaysOn = getAlwaysOnCharacterContext(params.character);

  const context = {
    worldState: (memoryState?.worldState as WorldState | null) ?? null,
    pinnedMemories: pinnedMemories.map((p) => ({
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

  const allocated = allocateMemoryPrompt(context, params.tierLevel);
  return { context, allocated };
}
