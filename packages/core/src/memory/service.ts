import { prisma } from "@kawaii/db";
import {
  clearAutoMemory,
  getFullConversationMemory,
  PinnedMemoryStorageLimitError,
  updateCharacterMemory,
  updateWorldState,
  upsertUserPinnedMemory,
} from "./repository";
import { updateMemoryStateSchema } from "./schema";
import { mergeRollingSummary } from "./summarizer";
import { updateRollingSummary } from "./repository";
import { upsertMemoryEmbedding } from "./embeddings";
import type { WorldState } from "./types";
import { reseedConversationContext } from "./context-seeder";
import { getPlanMemoryConfig } from "../subscriptions/plan-limits";
import { normalizeUserTier } from "../subscriptions/plans";

export { PinnedMemoryStorageLimitError };

export interface MemorySubstitutionContext {
  character: {
    name: string;
    description: string | null;
    systemPrompt: string;
    rules: string;
  };
  persona: {
    name: string;
    appearance: string;
    personality: string;
    background: string | null;
    speakingStyle: string | null;
    pronouns: string | null;
  } | null;
}

export async function getConversationMemoryForUser(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    select: {
      id: true,
      customMemory: true,
      characterId: true,
      startingSituationSnapshot: true,
      contextSeededAt: true,
      character: {
        select: {
          name: true,
          description: true,
          systemPrompt: true,
          rules: true,
        },
      },
      persona: {
        select: {
          name: true,
          appearance: true,
          personality: true,
          background: true,
          speakingStyle: true,
          pronouns: true,
        },
      },
    },
  });
  if (!conversation) throw new Error("Conversation not found");

  const { memoryState, pinnedMemories, timelineEvents, characterMemory } =
    await getFullConversationMemory(conversationId);

  const substitutionContext: MemorySubstitutionContext = {
    character: {
      name: conversation.character.name,
      description: conversation.character.description,
      systemPrompt: conversation.character.systemPrompt,
      rules: conversation.character.rules,
    },
    persona: conversation.persona,
  };

  return {
    conversationId,
    customMemory: conversation.customMemory,
    startingSituationSnapshot: conversation.startingSituationSnapshot,
    contextSeededAt: conversation.contextSeededAt?.toISOString() ?? null,
    substitutionContext,
    memoryState: memoryState
      ? {
          rollingSummary: memoryState.rollingSummary,
          worldState: memoryState.worldState as WorldState | null,
          summaryUpToMsgId: memoryState.summaryUpToMsgId,
          lastExtractedAt: memoryState.lastExtractedAt?.toISOString() ?? null,
        }
      : null,
    pinnedMemories: pinnedMemories.map((p) => ({
      id: p.id,
      category: p.category,
      content: p.content,
      source: p.source,
      confidence: p.confidence,
      isActive: p.isActive,
      createdAt: p.createdAt.toISOString(),
    })),
    timelineEvents: timelineEvents.map((e) => ({
      id: e.id,
      eventType: e.eventType,
      title: e.title,
      description: e.description,
      occurredAt: e.occurredAt.toISOString(),
      isActive: e.isActive,
    })),
    characterMemory: characterMemory
      ? {
          relationship: characterMemory.relationship,
          emotionalState: characterMemory.emotionalState,
          speechNotes: characterMemory.speechNotes,
          experiences: characterMemory.experiences,
        }
      : null,
    health: {
      pinnedCount: pinnedMemories.length,
      timelineCount: timelineEvents.length,
      summaryLength: memoryState?.rollingSummary?.length ?? 0,
      lastExtractedAt: memoryState?.lastExtractedAt?.toISOString() ?? null,
    },
  };
}

export async function updateConversationMemoryForUser(
  conversationId: string,
  userId: string,
  raw: unknown
) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    select: { id: true, characterId: true },
  });
  if (!conversation) throw new Error("Conversation not found");

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { subscriptionTier: true },
  });
  const tier = await normalizeUserTier(user.subscriptionTier);
  const memoryConfig = await getPlanMemoryConfig(tier);
  const pinStorageOptions = { maxPinnedMemoriesStored: memoryConfig.maxPinnedMemoriesStored };

  const parsed = updateMemoryStateSchema.parse(raw);

  if (parsed.worldState) {
    await updateWorldState(conversationId, parsed.worldState as WorldState);
  }

  if (parsed.pinnedMemories) {
    for (const item of parsed.pinnedMemories) {
      if (item.id && item.isActive === false) {
        await prisma.conversationPinnedMemory.updateMany({
          where: { id: item.id, conversationId },
          data: { isActive: false },
        });
      } else {
        await upsertUserPinnedMemory(conversationId, item, pinStorageOptions);
      }
    }
  }

  if (parsed.timelineEvents) {
    for (const event of parsed.timelineEvents) {
      if (event.id && event.isActive === false) {
        await prisma.conversationTimelineEvent.updateMany({
          where: { id: event.id, conversationId },
          data: { isActive: false },
        });
      } else if (!event.id) {
        await prisma.conversationTimelineEvent.create({
          data: {
            conversationId,
            eventType: event.eventType,
            title: event.title,
            description: event.description,
          },
        });
      }
    }
  }

  if (parsed.characterMemory) {
    await updateCharacterMemory(conversationId, conversation.characterId, parsed.characterMemory);
  }

  return getConversationMemoryForUser(conversationId, userId);
}

export async function reseedContextConversationMemory(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    select: { id: true },
  });
  if (!conversation) throw new Error("Conversation not found");

  await reseedConversationContext(conversationId, userId);
  return getConversationMemoryForUser(conversationId, userId);
}

export async function rebuildConversationMemory(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!conversation) throw new Error("Conversation not found");

  const summary = await mergeRollingSummary(
    null,
    conversation.messages.map((m) => ({ role: m.role, content: m.content }))
  );

  if (summary) {
    const lastMsg = conversation.messages[conversation.messages.length - 1];
    await updateRollingSummary(conversationId, summary, lastMsg?.id ?? "");
    await upsertMemoryEmbedding({
      conversationId,
      characterId: conversation.characterId,
      sourceType: "summary",
      sourceId: conversationId,
      content: summary,
    });
  }

  return getConversationMemoryForUser(conversationId, userId);
}

export async function resetAutoConversationMemory(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    select: { id: true },
  });
  if (!conversation) throw new Error("Conversation not found");

  await clearAutoMemory(conversationId);
  return getConversationMemoryForUser(conversationId, userId);
}

export async function migrateCustomMemoryToStructured(conversationId: string, userId: string) {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    select: { id: true, customMemory: true },
  });
  if (!conversation?.customMemory?.trim()) {
    return getConversationMemoryForUser(conversationId, userId);
  }

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { subscriptionTier: true },
  });
  const tier = await normalizeUserTier(user.subscriptionTier);
  const memoryConfig = await getPlanMemoryConfig(tier);

  await upsertUserPinnedMemory(
    conversationId,
    {
      category: "lore",
      content: conversation.customMemory.trim(),
    },
    { maxPinnedMemoriesStored: memoryConfig.maxPinnedMemoriesStored }
  );

  return getConversationMemoryForUser(conversationId, userId);
}
