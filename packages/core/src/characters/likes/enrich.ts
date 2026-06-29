import { getLikedCharacterIdsForUser } from "./repository";

export async function attachLikedByMeToCharacters<T extends { id: string }>(
  characters: T[],
  userId?: string | null
): Promise<(T & { likedByMe: boolean })[]> {
  if (!userId || characters.length === 0) {
    return characters.map((character) => ({ ...character, likedByMe: false }));
  }

  const likedIds = await getLikedCharacterIdsForUser(
    userId,
    characters.map((character) => character.id)
  );

  return characters.map((character) => ({
    ...character,
    likedByMe: likedIds.has(character.id),
  }));
}
