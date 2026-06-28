import { prisma } from "@/lib/db";
import { CreateBotInput, UpdateBotInput } from "./schema";
import { Prisma } from "@prisma/client";

export interface PublicBotFilters {
  search?: string;
  tag?: string;
  sort?: "newest" | "popular" | "trending";
}

const creatorSelect = { id: true, name: true, handle: true } as const;

const publicBotInclude = {
  creator: { select: creatorSelect },
  _count: { select: { likes: true, conversations: true, comments: true } },
} as const;

export function createBot(creatorId: string, data: CreateBotInput) {
  return prisma.bot.create({ data: { ...data, creatorId } });
}

export function getBotById(id: string) {
  return prisma.bot.findUnique({
    where: { id },
    include: {
      creator: { select: creatorSelect },
      _count: { select: { likes: true, conversations: true, comments: true } },
    },
  });
}

export function getBotsByCreator(creatorId: string) {
  return prisma.bot.findMany({
    where: { creatorId },
    orderBy: { updatedAt: "desc" },
    include: {
      creator: { select: creatorSelect },
      _count: { select: { likes: true, conversations: true, comments: true } },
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

  if (filters?.sort === "trending") {
    return getTrendingPublicBots(where);
  }

  const orderBy: Prisma.BotOrderByWithRelationInput =
    filters?.sort === "popular" ? { conversations: { _count: "desc" } } : { createdAt: "desc" };

  return prisma.bot.findMany({
    where,
    orderBy,
    include: publicBotInclude,
  });
}

async function getTrendingPublicBots(where: Prisma.BotWhereInput) {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const recentCounts = await prisma.conversation.groupBy({
    by: ["botId"],
    where: {
      createdAt: { gte: weekAgo },
      bot: where,
    },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 100,
  });

  const botIds = recentCounts.map((row) => row.botId);
  if (botIds.length === 0) {
    return prisma.bot.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: publicBotInclude,
    });
  }

  const bots = await prisma.bot.findMany({
    where: { ...where, id: { in: botIds } },
    include: publicBotInclude,
  });

  const order = new Map(botIds.map((id, index) => [id, index]));
  return bots.sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));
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
      creator: { select: creatorSelect },
      _count: { select: { likes: true, conversations: true, comments: true } },
    },
  });
}

export function getRecentBotsByCreator(creatorId: string, limit = 4) {
  return prisma.bot.findMany({
    where: { creatorId },
    orderBy: { updatedAt: "desc" },
    take: limit,
    include: {
      _count: { select: { likes: true, conversations: true, comments: true } },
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
