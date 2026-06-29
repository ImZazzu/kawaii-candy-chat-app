import { z } from "zod";

export const visibilitySchema = z.enum(["public", "private", "unlisted"]);

export const createCharacterSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(1000).optional(),
  systemPrompt: z.string().min(1).max(8000),
  rules: z.string().max(4000).default(""),
  exampleDialogues: z.string().max(4000).default(""),
  firstMessages: z.string().max(4000).default(""),
  visibility: visibilitySchema.default("private"),
  tags: z.array(z.string().max(30)).max(10).default([]),
});

export const updateCharacterSchema = createCharacterSchema.partial();

export type CreateCharacterInput = z.infer<typeof createCharacterSchema>;
export type UpdateCharacterInput = z.infer<typeof updateCharacterSchema>;
