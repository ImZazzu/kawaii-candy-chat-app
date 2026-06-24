import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export interface ListAdminBotsParams {
  q?: string;
  visibility?: string;
  page?: number;
  limit?: number;
}

export async function listAdminBots(params: ListAdminBotsParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 25));
  const skip = (page - 1) * limit;

  const where: Prisma.BotWhereInput = {};
  if (params.visibility && params.visibility !== "all") where.visibility = params.visibility;
  if (params.q?.trim()) {
    const q = params.q.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { tags: { has: q } },
    ];
  }

  const [bots, total] = await Promise.all([
    prisma.bot.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        creator: { select: { id: true, email: true, name: true } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    prisma.bot.count({ where }),
  ]);

  return { bots, total, page, limit };
}

export function updateAdminBot(
  id: string,
  data: { visibility?: string; isFeatured?: boolean }
) {
  return prisma.bot.update({
    where: { id },
    data,
    include: {
      creator: { select: { id: true, email: true, name: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });
}

export function deleteAdminBot(id: string) {
  return prisma.bot.delete({ where: { id } });
}
