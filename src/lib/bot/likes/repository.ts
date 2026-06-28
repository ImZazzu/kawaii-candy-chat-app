import { prisma } from "@/lib/db";

export async function getLikeState(botId: string, userId?: string | null) {
  const [count, existing] = await Promise.all([
    prisma.botLike.count({ where: { botId } }),
    userId
      ? prisma.botLike.findUnique({ where: { userId_botId: { userId, botId } } })
      : Promise.resolve(null),
  ]);

  return { count, likedByMe: !!existing };
}

export async function toggleLike(botId: string, userId: string) {
  const existing = await prisma.botLike.findUnique({
    where: { userId_botId: { userId, botId } },
  });

  if (existing) {
    await prisma.botLike.delete({ where: { id: existing.id } });
  } else {
    await prisma.botLike.create({ data: { userId, botId } });
  }

  return getLikeState(botId, userId);
}

export async function getLikedBotIdsForUser(userId: string, botIds: string[]): Promise<Set<string>> {
  if (botIds.length === 0) {
    return new Set();
  }

  const likes = await prisma.botLike.findMany({
    where: { userId, botId: { in: botIds } },
    select: { botId: true },
  });

  return new Set(likes.map((like) => like.botId));
}
