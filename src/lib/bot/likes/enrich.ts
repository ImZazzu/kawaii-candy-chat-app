import { getLikedBotIdsForUser } from "./repository";

export async function attachLikedByMeToBots<T extends { id: string }>(
  bots: T[],
  userId?: string | null
): Promise<(T & { likedByMe: boolean })[]> {
  if (!userId || bots.length === 0) {
    return bots.map((bot) => ({ ...bot, likedByMe: false }));
  }

  const likedIds = await getLikedBotIdsForUser(
    userId,
    bots.map((bot) => bot.id)
  );

  return bots.map((bot) => ({
    ...bot,
    likedByMe: likedIds.has(bot.id),
  }));
}
