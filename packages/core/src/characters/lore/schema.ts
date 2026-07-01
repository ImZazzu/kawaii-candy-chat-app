import { z } from "zod";
import { LORE_CATEGORIES, LORE_PRIORITIES } from "../../memory/types";

export const loreEntrySchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(200),
  category: z.enum(LORE_CATEGORIES).default("other"),
  content: z.string().min(1).max(2000),
  keywords: z.array(z.string().max(100)).max(20).default([]),
  priority: z.enum(LORE_PRIORITIES).default("medium"),
  sortOrder: z.number().int().min(0).max(1000).default(0),
  isActive: z.boolean().default(true),
  source: z.enum(["manual", "ai_generated", "chat_promoted"]).default("manual"),
});

export const characterMemorySettingsSchema = z.object({
  trackPromises: z.boolean().default(true),
  trackBoundaries: z.boolean().default(true),
  trackPreferences: z.boolean().default(true),
  trackRelationship: z.boolean().default(true),
});

export const customVariablesSchema = z.record(z.string(), z.string()).default({});

export const MAX_LORE_ENTRIES_PER_CHARACTER = 50;

export const upsertLoreEntriesSchema = z.object({
  entries: z.array(loreEntrySchema).max(MAX_LORE_ENTRIES_PER_CHARACTER),
});

export type LoreEntryInput = z.infer<typeof loreEntrySchema>;
