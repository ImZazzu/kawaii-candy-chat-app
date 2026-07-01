export const MEMORY_CATEGORIES = [
  "preference",
  "relationship",
  "promise",
  "like_dislike",
  "boundary",
  "lore",
] as const;

export type MemoryCategory = (typeof MEMORY_CATEGORIES)[number];

export const TIMELINE_EVENT_TYPES = [
  "first_meeting",
  "conflict",
  "confession",
  "travel",
  "villain_intro",
  "custom",
] as const;

export type TimelineEventType = (typeof TIMELINE_EVENT_TYPES)[number];

export const LORE_CATEGORIES = [
  "location",
  "character",
  "item",
  "world_rule",
  "organization",
  "other",
] as const;

export type LoreCategory = (typeof LORE_CATEGORIES)[number];

export const LORE_PRIORITIES = ["low", "medium", "high"] as const;
export type LorePriority = (typeof LORE_PRIORITIES)[number];

export interface WorldState {
  location?: string | null;
  timeOfDay?: string | null;
  charactersPresent?: string[] | null;
  mood?: string | null;
  activeGoal?: string | null;
  plotThreads?: string[] | null;
}

export interface RetrievedMemoryChunk {
  content: string;
  sourceType: string;
  sourceId: string;
  similarity?: number;
}

export interface TriggeredLoreEntry {
  id: string;
  title: string;
  category: string;
  content: string;
  priority: string;
}

export interface MemoryPromptContext {
  worldState: WorldState | null;
  pinnedMemories: { category: string; content: string; source: string }[];
  characterMemory: {
    relationship?: string | null;
    emotionalState?: string | null;
    speechNotes?: string | null;
    experiences?: string | null;
  } | null;
  retrievedMemories: RetrievedMemoryChunk[];
  triggeredLore: TriggeredLoreEntry[];
  rollingSummary: string | null;
  scenario?: string | null;
  worldInformation?: string | null;
  characterRelationships?: string | null;
  authorsNotes?: string | null;
  jailbreakResistance?: string | null;
}

export interface AllocatedMemoryPrompt {
  worldStateText: string | null;
  pinnedMemoriesText: string | null;
  characterMemoryText: string | null;
  retrievedMemoriesText: string | null;
  triggeredLoreText: string | null;
  rollingSummaryText: string | null;
  scenarioText: string | null;
  worldInformationText: string | null;
  characterRelationshipsText: string | null;
  authorsNotesText: string | null;
  jailbreakResistanceText: string | null;
}

export const MEMORY_LIMITS = {
  maxAutoPinned: 50,
  maxTimelineEvents: 100,
  maxSummaryTokens: 800,
  minExtractionConfidence: 0.7,
  minRetrievalSimilarity: 0.75,
  maxRetrievalTopK: 5,
} as const;
