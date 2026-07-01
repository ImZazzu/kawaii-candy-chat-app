import { prisma } from "@kawaii/db";
import { Prisma } from "@prisma/client";
import type { MemoryCategory } from "./types";
import type { WorldState } from "./types";
import { MEMORY_LIMITS } from "./types";
import type { MemoryExtractionResult } from "./schema";

export async function ensureMemoryState(conversationId: string) {
  return prisma.conversationMemoryState.upsert({
    where: { conversationId },
    create: { conversationId },
    update: {},
  });
}

export async function getFullConversationMemory(conversationId: string) {
  const [memoryState, pinnedMemories, timelineEvents, characterMemory] = await Promise.all([
    prisma.conversationMemoryState.findUnique({ where: { conversationId } }),
    prisma.conversationPinnedMemory.findMany({
      where: { conversationId, isActive: true },
      orderBy: [{ source: "asc" }, { updatedAt: "desc" }],
    }),
    prisma.conversationTimelineEvent.findMany({
      where: { conversationId, isActive: true },
      orderBy: { occurredAt: "desc" },
      take: MEMORY_LIMITS.maxTimelineEvents,
    }),
    prisma.conversationCharacterMemory.findUnique({ where: { conversationId } }),
  ]);

  return { memoryState, pinnedMemories, timelineEvents, characterMemory };
}

export async function applyExtractionResult(
  conversationId: string,
  characterId: string,
  result: MemoryExtractionResult,
  messageId?: string
) {
  const autoPinnedCount = await prisma.conversationPinnedMemory.count({
    where: { conversationId, source: "auto", isActive: true },
  });

  let autoAdded = 0;
  for (const item of result.pinnedAdd) {
    if (item.confidence < MEMORY_LIMITS.minExtractionConfidence) continue;
    if (autoPinnedCount + autoAdded >= MEMORY_LIMITS.maxAutoPinned) continue;

    await prisma.conversationPinnedMemory.create({
      data: {
        conversationId,
        category: item.category,
        content: item.content,
        source: "auto",
        confidence: item.confidence,
        messageId: messageId ?? null,
      },
    });
    autoAdded += 1;
  }

  for (const update of result.pinnedUpdate) {
    const existing = await prisma.conversationPinnedMemory.findFirst({
      where: { id: update.id, conversationId, source: { not: "user" } },
    });
    if (existing) {
      await prisma.conversationPinnedMemory.update({
        where: { id: update.id },
        data: { content: update.content },
      });
    }
  }

  for (const id of result.pinnedDeactivate) {
    await prisma.conversationPinnedMemory.updateMany({
      where: { id, conversationId, source: "auto" },
      data: { isActive: false },
    });
  }

  const timelineCount = await prisma.conversationTimelineEvent.count({
    where: { conversationId, isActive: true },
  });

  for (const event of result.timelineAdd) {
    if (timelineCount >= MEMORY_LIMITS.maxTimelineEvents) break;
    await prisma.conversationTimelineEvent.create({
      data: {
        conversationId,
        eventType: event.eventType,
        title: event.title,
        description: event.description,
        messageId: messageId ?? null,
      },
    });
  }

  if (result.worldStatePatch && Object.keys(result.worldStatePatch).length > 0) {
    const current = await ensureMemoryState(conversationId);
    const merged = {
      ...((current.worldState as WorldState | null) ?? {}),
      ...result.worldStatePatch,
    };
    await prisma.conversationMemoryState.update({
      where: { conversationId },
      data: {
        worldState: merged as Prisma.InputJsonValue,
        lastExtractedAt: new Date(),
        version: { increment: 1 },
      },
    });
  } else {
    await prisma.conversationMemoryState.updateMany({
      where: { conversationId },
      data: { lastExtractedAt: new Date(), version: { increment: 1 } },
    });
  }

  if (result.characterMemoryPatch && Object.keys(result.characterMemoryPatch).length > 0) {
    await prisma.conversationCharacterMemory.upsert({
      where: { conversationId },
      create: {
        conversationId,
        characterId,
        ...result.characterMemoryPatch,
        updatedAt: new Date(),
      },
      update: {
        ...result.characterMemoryPatch,
        updatedAt: new Date(),
      },
    });
  }
}

export async function updateRollingSummary(
  conversationId: string,
  summary: string,
  summaryUpToMsgId: string
) {
  await prisma.conversationMemoryState.upsert({
    where: { conversationId },
    create: {
      conversationId,
      rollingSummary: summary,
      summaryUpToMsgId,
      lastExtractedAt: new Date(),
    },
    update: {
      rollingSummary: summary,
      summaryUpToMsgId,
      lastExtractedAt: new Date(),
      version: { increment: 1 },
    },
  });
}

export async function clearAutoMemory(conversationId: string) {
  await prisma.conversationPinnedMemory.updateMany({
    where: { conversationId, source: "auto" },
    data: { isActive: false },
  });
  await prisma.conversationTimelineEvent.updateMany({
    where: { conversationId },
    data: { isActive: false },
  });
  await prisma.conversationMemoryState.updateMany({
    where: { conversationId },
    data: {
      rollingSummary: null,
      worldState: Prisma.JsonNull,
      summaryUpToMsgId: null,
      version: { increment: 1 },
    },
  });
  await prisma.conversationCharacterMemory.deleteMany({ where: { conversationId } });
  await prisma.memoryEmbedding.deleteMany({ where: { conversationId } });
}

export async function upsertUserPinnedMemory(
  conversationId: string,
  data: { id?: string; category: MemoryCategory; content: string; isActive?: boolean }
) {
  if (data.id) {
    return prisma.conversationPinnedMemory.update({
      where: { id: data.id },
      data: {
        category: data.category,
        content: data.content,
        source: "user",
        confidence: 1,
        isActive: data.isActive ?? true,
      },
    });
  }

  return prisma.conversationPinnedMemory.create({
    data: {
      conversationId,
      category: data.category,
      content: data.content,
      source: "user",
      confidence: 1,
      isActive: data.isActive ?? true,
    },
  });
}

export async function updateWorldState(conversationId: string, worldState: WorldState) {
  return prisma.conversationMemoryState.upsert({
    where: { conversationId },
    create: { conversationId, worldState: worldState as Prisma.InputJsonValue },
    update: { worldState: worldState as Prisma.InputJsonValue, version: { increment: 1 } },
  });
}

export async function updateCharacterMemory(
  conversationId: string,
  characterId: string,
  patch: {
    relationship?: string | null;
    emotionalState?: string | null;
    speechNotes?: string | null;
    experiences?: string | null;
  }
) {
  return prisma.conversationCharacterMemory.upsert({
    where: { conversationId },
    create: { conversationId, characterId, ...patch, updatedAt: new Date() },
    update: { ...patch, updatedAt: new Date() },
  });
}
