import { prisma } from "@kawaii/db";

export async function getLikeState(characterId: string, userId?: string | null) {
  const [count, existing] = await Promise.all([
    prisma.characterLike.count({ where: { characterId } }),
    userId
      ? prisma.characterLike.findUnique({ where: { userId_characterId: { userId, characterId } } })
      : Promise.resolve(null),
  ]);

  return { count, likedByMe: !!existing };
}

export async function toggleLike(characterId: string, userId: string) {
  const existing = await prisma.characterLike.findUnique({
    where: { userId_characterId: { userId, characterId } },
  });

  if (existing) {
    await prisma.characterLike.delete({ where: { id: existing.id } });
  } else {
    await prisma.characterLike.create({ data: { userId, characterId } });
  }

  return getLikeState(characterId, userId);
}

export async function getLikedCharacterIdsForUser(userId: string, characterIds: string[]): Promise<Set<string>> {
  if (characterIds.length === 0) {
    return new Set();
  }

  const likes = await prisma.characterLike.findMany({
    where: { userId, characterId: { in: characterIds } },
    select: { characterId: true },
  });

  return new Set(likes.map((like) => like.characterId));
}
