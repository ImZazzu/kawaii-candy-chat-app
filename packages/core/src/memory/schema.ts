import { z } from "zod";
import { MEMORY_CATEGORIES, TIMELINE_EVENT_TYPES } from "./types";

const pinnedAddSchema = z.object({
  category: z.enum(MEMORY_CATEGORIES),
  content: z.string().min(1).max(2000),
  confidence: z.number().min(0).max(1),
});

const pinnedUpdateSchema = z.object({
  id: z.string().min(1),
  content: z.string().min(1).max(2000),
});

const timelineAddSchema = z.object({
  eventType: z.enum(TIMELINE_EVENT_TYPES),
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(2000),
});

const worldStatePatchSchema = z.object({
  location: z.string().max(500).nullable().optional(),
  timeOfDay: z.string().max(200).nullable().optional(),
  charactersPresent: z.array(z.string().max(100)).max(20).nullable().optional(),
  mood: z.string().max(200).nullable().optional(),
  activeGoal: z.string().max(500).nullable().optional(),
  plotThreads: z.array(z.string().max(300)).max(20).nullable().optional(),
});

const characterMemoryPatchSchema = z.object({
  relationship: z.string().max(2000).nullable().optional(),
  emotionalState: z.string().max(500).nullable().optional(),
  speechNotes: z.string().max(2000).nullable().optional(),
  experiences: z.string().max(4000).nullable().optional(),
});

export const memoryExtractionResultSchema = z.object({
  pinnedAdd: z.array(pinnedAddSchema).default([]),
  pinnedUpdate: z.array(pinnedUpdateSchema).default([]),
  pinnedDeactivate: z.array(z.string()).default([]),
  timelineAdd: z.array(timelineAddSchema).default([]),
  worldStatePatch: worldStatePatchSchema.nullable().optional(),
  characterMemoryPatch: characterMemoryPatchSchema.nullable().optional(),
});

export type MemoryExtractionResult = z.infer<typeof memoryExtractionResultSchema>;

export const loreSuggestionSchema = z.object({
  title: z.string().min(1).max(200),
  category: z.string().min(1).max(50),
  content: z.string().min(1).max(2000),
  keywords: z.array(z.string().max(100)).max(20),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  confidence: z.number().min(0).max(1),
});

export const loreExtractionResultSchema = z.object({
  suggestions: z.array(loreSuggestionSchema).default([]),
});

export type LoreSuggestion = z.infer<typeof loreSuggestionSchema>;

export const generatedLoreResultSchema = z.object({
  entries: z.array(loreSuggestionSchema).default([]),
});

export const updateMemoryStateSchema = z.object({
  worldState: z
    .object({
      location: z.string().max(500).nullable().optional(),
      timeOfDay: z.string().max(200).nullable().optional(),
      charactersPresent: z.array(z.string().max(100)).max(20).nullable().optional(),
      mood: z.string().max(200).nullable().optional(),
      activeGoal: z.string().max(500).nullable().optional(),
      plotThreads: z.array(z.string().max(300)).max(20).nullable().optional(),
    })
    .optional(),
  pinnedMemories: z
    .array(
      z.object({
        id: z.string().optional(),
        category: z.enum(MEMORY_CATEGORIES),
        content: z.string().min(1).max(2000),
        isActive: z.boolean().optional(),
      })
    )
    .optional(),
  timelineEvents: z
    .array(
      z.object({
        id: z.string().optional(),
        eventType: z.enum(TIMELINE_EVENT_TYPES),
        title: z.string().min(1).max(200),
        description: z.string().min(1).max(2000),
        isActive: z.boolean().optional(),
      })
    )
    .optional(),
  characterMemory: characterMemoryPatchSchema.optional(),
});
