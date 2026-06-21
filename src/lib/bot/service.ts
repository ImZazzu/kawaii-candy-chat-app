import { createBotSchema, updateBotSchema } from "./schema";
import * as repo from "./repository";

export async function createBot(creatorId: string, raw: unknown) {
  const data = createBotSchema.parse(raw);
  return repo.createBot(creatorId, data);
}

export async function updateOwnedBot(botId: string, creatorId: string, raw: unknown) {
  const data = updateBotSchema.parse(raw);
  const result = await repo.updateBot(botId, creatorId, data);
  if (result.count === 0) throw new Error("Not found or not owner");
  return repo.getBotById(botId);
}

export async function deleteOwnedBot(botId: string, creatorId: string) {
  const result = await repo.deleteBot(botId, creatorId);
  if (result.count === 0) throw new Error("Not found or not owner");
}

export const listPublicBots = repo.getPublicBots;
export const listPublicBotTags = repo.getPublicBotTags;
export const listFeaturedPublicBots = repo.getFeaturedPublicBots;
export const listMyBots = repo.getBotsByCreator;
export const listRecentMyBots = repo.getRecentBotsByCreator;
export const getBot = repo.getBotById;
