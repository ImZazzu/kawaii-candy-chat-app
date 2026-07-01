import { prisma } from "@kawaii/db";
import { CreateCharacterInput, UpdateCharacterInput } from "./schema";
import { Prisma } from "@prisma/client";

export interface PublicCharacterFilters {
  search?: string;
  tag?: string;
  sort?: "newest" | "popular" | "trending";
}

const creatorSelect = { id: true, name: true, handle: true } as const;

const publicCharacterInclude = {
  creator: { select: creatorSelect },
  _count: { select: { likes: true, conversations: true, comments: true } },
} as const;

export function createCharacter(creatorId: string, data: CreateCharacterInput) {
  return prisma.character.create({ data: { ...data, creatorId } });
}

export function getCharacterById(id: string) {
  return prisma.character.findUnique({
    where: { id },
    include: {
      creator: { select: creatorSelect },
      loreEntries: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      _count: { select: { likes: true, conversations: true, comments: true } },
    },
  });
}

export function getCharactersByCreator(creatorId: string) {
  return prisma.character.findMany({
    where: { creatorId },
    orderBy: { updatedAt: "desc" },
    include: {
      creator: { select: creatorSelect },
      _count: { select: { likes: true, conversations: true, comments: true } },
    },
  });
}

function buildPublicCharactersWhere(filters?: PublicCharacterFilters): Prisma.CharacterWhereInput {
  const where: Prisma.CharacterWhereInput = { visibility: "public" };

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

export function getPublicCharacters(filters?: PublicCharacterFilters) {
  const where = buildPublicCharactersWhere(filters);

  if (filters?.sort === "trending") {
    return getTrendingPublicCharacters(where);
  }

  const orderBy: Prisma.CharacterOrderByWithRelationInput =
    filters?.sort === "popular" ? { conversations: { _count: "desc" } } : { createdAt: "desc" };

  return prisma.character.findMany({
    where,
    orderBy,
    include: publicCharacterInclude,
  });
}

async function getTrendingPublicCharacters(where: Prisma.CharacterWhereInput) {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const recentCounts = await prisma.conversation.groupBy({
    by: ["characterId"],
    where: {
      createdAt: { gte: weekAgo },
      character: where,
    },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 100,
  });

  const characterIds = recentCounts.map((row) => row.characterId);
  if (characterIds.length === 0) {
    return prisma.character.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: publicCharacterInclude,
    });
  }

  const bots = await prisma.character.findMany({
    where: { ...where, id: { in: characterIds } },
    include: publicCharacterInclude,
  });

  const order = new Map(characterIds.map((id, index) => [id, index]));
  return bots.sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));
}

export async function getPublicCharacterTags(limit = 20) {
  const bots = await prisma.character.findMany({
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

export function getFeaturedPublicCharacters(limit = 6) {
  return prisma.character.findMany({
    where: { visibility: "public" },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: limit,
    include: {
      creator: { select: creatorSelect },
      _count: { select: { likes: true, conversations: true, comments: true } },
    },
  });
}

export function getRecentCharactersByCreator(creatorId: string, limit = 4) {
  return prisma.character.findMany({
    where: { creatorId },
    orderBy: { updatedAt: "desc" },
    take: limit,
    include: {
      _count: { select: { likes: true, conversations: true, comments: true } },
    },
  });
}

export function updateCharacter(id: string, creatorId: string, data: UpdateCharacterInput) {
  return prisma.character.updateMany({ where: { id, creatorId }, data });
}

export function deleteCharacter(id: string, creatorId: string) {
  return prisma.character.deleteMany({ where: { id, creatorId } });
}

export async function getPublicMarketingStats() {
  const [publicCharacterCount, conversationAggregate] = await Promise.all([
    prisma.character.count({ where: { visibility: "public" } }),
    prisma.conversation.count(),
  ]);

  return {
    publicCharacterCount,
    totalConversations: conversationAggregate,
  };
}
