import type { AllocatedMemoryPrompt, CharacterMemorySnapshot, MemoryPromptContext } from "./types";
import type { PlanMemoryConfig } from "../subscriptions/plan-memory-core";
import { estimateTokens, truncateTextToTokenBudget } from "../chat/token-estimator";
import type { WorldState } from "./types";

export interface MemoryBudgetSlices {
  currentContext: number;
  pinned: number;
  retrieved: number;
  summary: number;
  lorebook: number;
  staticWorld: number;
}

export function getMemoryBudgetSlices(config: PlanMemoryConfig): MemoryBudgetSlices {
  const lorebook = config.lorebookTokenBudget;
  return {
    currentContext: config.currentContextTokenBudget,
    pinned: config.pinnedMemoryTokenBudget,
    retrieved: config.retrievedMemoryTokenBudget,
    summary: config.summaryTokenBudget,
    lorebook,
    staticWorld: Math.max(100, Math.floor(lorebook * 0.25)),
  };
}

export function formatCurrentContext(
  worldState: WorldState | null,
  characterMemory: CharacterMemorySnapshot | null
): string | null {
  const lines: string[] = [];

  if (worldState?.location) lines.push(`Location: ${worldState.location}`);
  if (worldState?.timeOfDay) lines.push(`Time: ${worldState.timeOfDay}`);
  if (worldState?.charactersPresent?.length) {
    lines.push(`Characters present: ${worldState.charactersPresent.join(", ")}`);
  }
  if (worldState?.mood) lines.push(`Mood: ${worldState.mood}`);
  if (worldState?.activeGoal) lines.push(`Active goal: ${worldState.activeGoal}`);
  if (worldState?.plotThreads?.length) {
    lines.push(`Open threads: ${worldState.plotThreads.join("; ")}`);
  }
  if (characterMemory?.relationship) {
    lines.push(`Relationship to user: ${characterMemory.relationship}`);
  }
  if (characterMemory?.emotionalState) {
    lines.push(`Emotional state: ${characterMemory.emotionalState}`);
  }
  if (characterMemory?.speechNotes) {
    lines.push(`Speech notes: ${characterMemory.speechNotes}`);
  }
  if (characterMemory?.experiences) {
    lines.push(`Recent shared experiences: ${characterMemory.experiences}`);
  }

  return lines.length ? lines.join("\n") : null;
}

function formatPinned(
  pinned: MemoryPromptContext["pinnedMemories"],
  budget: number
): string | null {
  if (!pinned.length) return null;
  const byCategory = new Map<string, string[]>();
  for (const p of pinned) {
    const list = byCategory.get(p.category) ?? [];
    list.push(`- ${p.content}`);
    byCategory.set(p.category, list);
  }
  let text = "";
  for (const [category, items] of byCategory) {
    text += `[${category}]\n${items.join("\n")}\n\n`;
  }
  return truncateTextToTokenBudget(text.trim(), budget) || null;
}

/** Semantic memory retrieval — vector/meaning-based recall injected as Relevant Retrieved Memories. */
function formatRetrieved(
  chunks: MemoryPromptContext["retrievedMemories"],
  budget: number
): string | null {
  if (!chunks.length) return null;
  const sorted = [...chunks].sort((a, b) => (b.similarity ?? 0) - (a.similarity ?? 0));
  let text = "";
  for (const chunk of sorted) {
    const line = `- ${chunk.content}\n`;
    if (estimateTokens(text + line) > budget) break;
    text += line;
  }
  return text.trim() || null;
}

function formatTriggeredLore(
  lore: MemoryPromptContext["triggeredLore"],
  budget: number
): string | null {
  if (!lore.length) return null;
  let text = "";
  for (const entry of lore) {
    const block = `[${entry.title}]\n${entry.content}\n\n`;
    if (estimateTokens(text + block) > budget) break;
    text += block;
  }
  return text.trim() || null;
}

function formatStaticWorldFields(
  context: MemoryPromptContext,
  budget: number
): Pick<
  AllocatedMemoryPrompt,
  "worldInformationText" | "characterRelationshipsText" | "authorsNotesText" | "jailbreakResistanceText"
> {
  let remaining = budget;
  const worldInformationText = context.worldInformation
    ? truncateTextToTokenBudget(context.worldInformation, remaining) || null
    : null;
  if (worldInformationText) remaining -= estimateTokens(worldInformationText);

  const characterRelationshipsText = context.characterRelationships
    ? truncateTextToTokenBudget(context.characterRelationships, remaining) || null
    : null;
  if (characterRelationshipsText) remaining -= estimateTokens(characterRelationshipsText);

  const authorsNotesText = context.authorsNotes
    ? truncateTextToTokenBudget(context.authorsNotes, Math.min(200, remaining)) || null
    : null;
  if (authorsNotesText) remaining -= estimateTokens(authorsNotesText);

  const jailbreakResistanceText = context.jailbreakResistance
    ? truncateTextToTokenBudget(context.jailbreakResistance, Math.min(200, remaining)) || null
    : null;

  return {
    worldInformationText,
    characterRelationshipsText,
    authorsNotesText,
    jailbreakResistanceText,
  };
}

export function allocateMemoryPrompt(
  context: MemoryPromptContext,
  config: PlanMemoryConfig
): AllocatedMemoryPrompt {
  const slices = getMemoryBudgetSlices(config);
  const triggeredLoreBudget = Math.max(0, slices.lorebook - slices.staticWorld);

  const currentContextRaw = formatCurrentContext(context.worldState, context.characterMemory);
  const staticFields = formatStaticWorldFields(context, slices.staticWorld);

  return {
    currentContextText: currentContextRaw
      ? truncateTextToTokenBudget(currentContextRaw, slices.currentContext) || null
      : null,
    pinnedMemoriesText: formatPinned(context.pinnedMemories, slices.pinned),
    retrievedMemoriesText: formatRetrieved(context.retrievedMemories, slices.retrieved),
    triggeredLoreText: formatTriggeredLore(context.triggeredLore, triggeredLoreBudget),
    rollingSummaryText: context.rollingSummary
      ? truncateTextToTokenBudget(context.rollingSummary, slices.summary)
      : null,
    ...staticFields,
  };
}

export function degradeMemoryPrompt(
  allocated: AllocatedMemoryPrompt,
  overflowTokens: number
): { allocated: AllocatedMemoryPrompt; remainingOverflow: number; degradedSections: string[] } {
  let overflow = overflowTokens;
  const result = { ...allocated };
  const degradedSections: string[] = [];

  const trimOrder: (keyof AllocatedMemoryPrompt)[] = [
    "retrievedMemoriesText",
    "triggeredLoreText",
    "rollingSummaryText",
    "pinnedMemoriesText",
    "currentContextText",
  ];

  for (const key of trimOrder) {
    if (overflow <= 0) break;
    const text = result[key];
    if (!text) continue;
    const tokens = estimateTokens(text);
    if (tokens <= overflow) {
      result[key] = null;
      degradedSections.push(key);
      overflow -= tokens;
    } else {
      const keep = Math.max(0, tokens - overflow);
      result[key] = truncateTextToTokenBudget(text, keep) || null;
      degradedSections.push(key);
      overflow = 0;
    }
  }

  return { allocated: result, remainingOverflow: overflow, degradedSections };
}

export function estimateAllocatedMemoryTokens(allocated: AllocatedMemoryPrompt): number {
  let total = 0;
  for (const value of Object.values(allocated)) {
    if (value) total += estimateTokens(value);
  }
  return total;
}

/** @deprecated Use getMemoryBudgetSlices(PlanMemoryConfig) */
export function getMemoryBudgetSlicesFromTierLevel(tierLevel: number): MemoryBudgetSlices {
  const tierMultiplier = tierLevel >= 2 ? 1.4 : tierLevel >= 1 ? 1.15 : 1;
  const lorebook = Math.floor(500 * tierMultiplier);
  return {
    currentContext: Math.floor(500 * tierMultiplier),
    pinned: Math.floor(600 * tierMultiplier),
    retrieved: Math.floor(500 * tierMultiplier),
    summary: Math.floor(800 * tierMultiplier),
    lorebook,
    staticWorld: Math.floor(300 * tierMultiplier),
  };
}
