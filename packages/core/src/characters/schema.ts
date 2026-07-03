import { z } from "zod";
import { assertCharacterTagsMatchNsfw, normalizeCharacterTags } from "./nsfw";

export const visibilitySchema = z.enum(["public", "private", "unlisted"]);

const characterFieldsSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(1000).optional(),
  systemPrompt: z.string().min(1).max(8000),
  rules: z.string().max(4000).default(""),
  exampleDialogues: z.string().max(4000).default(""),
  firstMessages: z.string().max(4000).default(""),
  startingSituation: z.string().max(4000).optional(),
  worldInformation: z.string().max(8000).optional(),
  characterRelationships: z.string().max(4000).optional(),
  memorySettings: z.record(z.string(), z.union([z.string(), z.boolean(), z.number()])).optional(),
  authorsNotes: z.string().max(4000).optional(),
  jailbreakResistance: z.string().max(2000).optional(),
  imageGenPrompt: z.string().max(2000).optional(),
  customVariables: z.record(z.string(), z.string()).optional(),
  visibility: visibilitySchema.default("private"),
  isNsfw: z.boolean().default(false),
  tags: z.array(z.string().max(30)).max(10).default([]),
});

export const createCharacterSchema = characterFieldsSchema.transform((data) => {
  const tags = normalizeCharacterTags(data.tags, data.isNsfw);
  assertCharacterTagsMatchNsfw(tags, data.isNsfw);
  return { ...data, tags };
});

export const updateCharacterSchema = characterFieldsSchema.partial();

export type CreateCharacterInput = z.infer<typeof createCharacterSchema>;
export type UpdateCharacterInput = z.infer<typeof updateCharacterSchema>;
