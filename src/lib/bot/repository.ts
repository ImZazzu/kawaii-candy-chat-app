import { prisma } from "@/lib/db";
import { CreateBotInput, UpdateBotInput } from "./schema";
import { Prisma } from "@prisma/client";

export interface PublicBotFilters {
  search?: string;
  tag?: string;
  sort?: "newest" | "popular";
}

const publicBotInclude = {
  creator: { select: { id: true, name: true } },
  _count: { select: { likes: true, conversations: true } },
} as const;

export function createBot(creatorId: string, data: CreateBotInput) {
  return prisma.bot.create({ data: { ...data, creatorId } });
}

export function getBotById(id: string) {
  return prisma.bot.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, name: true } },
      _count: { select: { likes: true, conversations: true } },
    },
  });
}

export function getBotsByCreator(creatorId: string) {
  return prisma.bot.findMany({
    where: { creatorId },
    orderBy: { updatedAt: "desc" },
    include: {
      creator: { select: { id: true, name: true } },
      _count: { select: { likes: true, conversations: true } },
    },
  });
}

function buildPublicBotsWhere(filters?: PublicBotFilters): Prisma.BotWhereInput {
  const where: Prisma.BotWhereInput = { visibility: "public" };

  if (filters?.search?.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  if (filters?.tag?.trim()) {
    where.tags = { has: filters.tag.trim().toLowerCase() };
  }

  return where;
}

export function getPublicBots(filters?: PublicBotFilters) {
  const where = buildPublicBotsWhere(filters);
  const orderBy: Prisma.BotOrderByWithRelationInput =
    filters?.sort === "popular" ? { conversations: { _count: "desc" } } : { createdAt: "desc" };

  return prisma.bot.findMany({
    where,
    orderBy,
    include: publicBotInclude,
  });
}

export async function getPublicBotTags(limit = 20) {
  const bots = await prisma.bot.findMany({
    where: { visibility: "public" },
    select: { tags: true },
  });

  const counts = new Map<string, number>();
  for (const bot of bots) {
    for (const tag of bot.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag]) => tag);
}

export function getFeaturedPublicBots(limit = 6) {
  return prisma.bot.findMany({
    where: { visibility: "public" },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: limit,
    include: {
      creator: { select: { id: true, name: true } },
      _count: { select: { likes: true, conversations: true } },
    },
  });
}

export function getRecentBotsByCreator(creatorId: string, limit = 4) {
  return prisma.bot.findMany({
    where: { creatorId },
    orderBy: { updatedAt: "desc" },
    take: limit,
    include: {
      _count: { select: { likes: true, conversations: true } },
    },
  });
}

export function updateBot(id: string, creatorId: string, data: UpdateBotInput) {
  return prisma.bot.updateMany({ where: { id, creatorId }, data });
}

export function deleteBot(id: string, creatorId: string) {
  return prisma.bot.deleteMany({ where: { id, creatorId } });
}

export async function getPublicMarketingStats() {
  const [publicCharacterCount, conversationAggregate] = await Promise.all([
    prisma.bot.count({ where: { visibility: "public" } }),
    prisma.conversation.count(),
  ]);

  return {
    publicCharacterCount,
    totalConversations: conversationAggregate,
  };
}
