import { prisma } from "@kawaii/db";
import { getRecentBadgeCutoff } from "../../characters/card-meta";
import type { Prisma } from "@prisma/client";

export interface ListAdminCharactersParams {
  q?: string;
  visibility?: string;
  featured?: string;
  badge?: string;
  page?: number;
  limit?: number;
}

export async function listAdminCharacters(params: ListAdminCharactersParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 25));
  const skip = (page - 1) * limit;

  const where: Prisma.CharacterWhereInput = {};
  if (params.visibility && params.visibility !== "all") where.visibility = params.visibility;
  if (params.featured === "featured") where.isFeatured = true;
  if (params.q?.trim()) {
    const q = params.q.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { tags: { has: q } },
    ];
  }

  const weekAgo = getRecentBadgeCutoff();
  if (params.badge === "new") {
    where.createdAt = { gte: weekAgo };
  } else if (params.badge === "updated") {
    where.AND = [
      ...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []),
      { createdAt: { lt: weekAgo } },
      { updatedAt: { gte: weekAgo } },
    ];
  }

  const [characters, total] = await Promise.all([
    prisma.character.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        creator: { select: { id: true, email: true, name: true } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    prisma.character.count({ where }),
  ]);

  return { characters, total, page, limit };
}

export function updateAdminCharacter(
  id: string,
  data: { visibility?: string; isFeatured?: boolean }
) {
  return prisma.character.update({
    where: { id },
    data,
    include: {
      creator: { select: { id: true, email: true, name: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });
}

export function deleteAdminCharacter(id: string) {
  return prisma.character.delete({ where: { id } });
}
