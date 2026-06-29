import { createCharacterSchema, updateCharacterSchema } from "./schema";
import * as repo from "./repository";

export async function createCharacter(creatorId: string, raw: unknown) {
  const data = createCharacterSchema.parse(raw);
  return repo.createCharacter(creatorId, data);
}

export async function updateOwnedCharacter(characterId: string, creatorId: string, raw: unknown) {
  const data = updateCharacterSchema.parse(raw);
  const result = await repo.updateCharacter(characterId, creatorId, data);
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
