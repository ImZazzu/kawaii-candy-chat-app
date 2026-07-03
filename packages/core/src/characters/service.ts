import { createCharacterSchema, updateCharacterSchema } from "./schema";
import { assertCharacterTagsMatchNsfw, normalizeCharacterTags } from "./nsfw";
import * as repo from "./repository";

export async function createCharacter(creatorId: string, raw: unknown) {
  const data = createCharacterSchema.parse(raw);
  return repo.createCharacter(creatorId, data);
}

export async function updateOwnedCharacter(characterId: string, creatorId: string, raw: unknown) {
  const data = updateCharacterSchema.parse(raw);
  const existing = await repo.getCharacterById(characterId);
  if (!existing || existing.creatorId !== creatorId) {
    throw new Error("Not found or not owner");
  }

  const isNsfw = data.isNsfw ?? existing.isNsfw;
  const tags =
    data.isNsfw !== undefined || data.tags !== undefined
      ? normalizeCharacterTags(data.tags ?? existing.tags, isNsfw)
      : undefined;
  if (tags) {
    assertCharacterTagsMatchNsfw(tags, isNsfw);
  }

  const payload = {
    ...data,
    ...(tags ? { tags } : {}),
    ...(data.isNsfw !== undefined ? { isNsfw } : {}),
  };

  const result = await repo.updateCharacter(characterId, creatorId, payload);
  if (result.count === 0) throw new Error("Not found or not owner");
  return repo.getCharacterById(characterId);
}

export async function deleteOwnedCharacter(characterId: string, creatorId: string) {
  const result = await repo.deleteCharacter(characterId, creatorId);
  if (result.count === 0) throw new Error("Not found or not owner");
}

export const listPublicCharacters = repo.getPublicCharacters;
export const listPublicCharacterTags = repo.getPublicCharacterTags;
export const listFeaturedPublicCharacters = repo.getFeaturedPublicCharacters;
export const listMyCharacters = repo.getCharactersByCreator;
export const listRecentMyCharacters = repo.getRecentCharactersByCreator;
export const getCharacter = repo.getCharacterById;
