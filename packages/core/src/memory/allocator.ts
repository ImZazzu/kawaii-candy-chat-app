import type { AllocatedMemoryPrompt, MemoryPromptContext } from "./types";
import { estimateTokens, truncateTextToTokenBudget } from "../chat/token-estimator";

export interface MemoryBudgetSlices {
  worldState: number;
  pinned: number;
  character: number;
  retrieved: number;
  summary: number;
  scenario: number;
  worldInfo: number;
}

export function getMemoryBudgetSlices(tierLevel: number): MemoryBudgetSlices {
  const tierMultiplier = tierLevel >= 2 ? 1.4 : tierLevel >= 1 ? 1.15 : 1;
  return {
    worldState: Math.floor(200 * tierMultiplier),
    pinned: Math.floor(600 * tierMultiplier),
    character: Math.floor(400 * tierMultiplier),
    retrieved: Math.floor(500 * tierMultiplier),
    summary: Math.floor(800 * tierMultiplier),
    scenario: Math.floor(300 * tierMultiplier),
    worldInfo: Math.floor(300 * tierMultiplier),
  };
}

function formatWorldState(worldState: MemoryPromptContext["worldState"]): string | null {
  if (!worldState) return null;
  const lines: string[] = [];
  if (worldState.location) lines.push(`Location: ${worldState.location}`);
  if (worldState.timeOfDay) lines.push(`Time: ${worldState.timeOfDay}`);
  if (worldState.mood) lines.push(`Mood: ${worldState.mood}`);
  if (worldState.activeGoal) lines.push(`Active goal: ${worldState.activeGoal}`);
  if (worldState.charactersPresent?.length) {
    lines.push(`Characters present: ${worldState.charactersPresent.join(", ")}`);
  }
  if (worldState.plotThreads?.length) {
    lines.push(`Open plot threads: ${worldState.plotThreads.join("; ")}`);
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

function formatCharacterMemory(
  mem: MemoryPromptContext["characterMemory"],
  budget: number
): string | null {
  if (!mem) return null;
  const lines: string[] = [];
  if (mem.relationship) lines.push(`Relationship with user: ${mem.relationship}`);
  if (mem.emotionalState) lines.push(`Emotional state: ${mem.emotionalState}`);
  if (mem.speechNotes) lines.push(`Speech notes: ${mem.speechNotes}`);
  if (mem.experiences) lines.push(`Shared experiences:\n${mem.experiences}`);
  const text = lines.join("\n");
  return text ? truncateTextToTokenBudget(text, budget) : null;
}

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

export function allocateMemoryPrompt(
  context: MemoryPromptContext,
  tierLevel: number
): AllocatedMemoryPrompt {
  const slices = getMemoryBudgetSlices(tierLevel);
  const retrievedBudget = slices.retrieved;

  return {
    worldStateText: truncateTextToTokenBudget(
      formatWorldState(context.worldState) ?? "",
      slices.worldState
    ) || null,
    pinnedMemoriesText: formatPinned(context.pinnedMemories, slices.pinned),
    characterMemoryText: formatCharacterMemory(context.characterMemory, slices.character),
    retrievedMemoriesText: formatRetrieved(context.retrievedMemories, retrievedBudget),
    triggeredLoreText: formatTriggeredLore(context.triggeredLore, retrievedBudget),
    rollingSummaryText: context.rollingSummary
      ? truncateTextToTokenBudget(context.rollingSummary, slices.summary)
      : null,
    scenarioText: context.scenario
      ? truncateTextToTokenBudget(context.scenario, slices.scenario)
      : null,
    worldInformationText: context.worldInformation
      ? truncateTextToTokenBudget(context.worldInformation, slices.worldInfo)
      : null,
    characterRelationshipsText: context.characterRelationships
      ? truncateTextToTokenBudget(context.characterRelationships, slices.worldInfo)
      : null,
    authorsNotesText: context.authorsNotes
      ? truncateTextToTokenBudget(context.authorsNotes, 200)
      : null,
    jailbreakResistanceText: context.jailbreakResistance
      ? truncateTextToTokenBudget(context.jailbreakResistance, 200)
      : null,
  };
}

export function degradeMemoryPrompt(
  allocated: AllocatedMemoryPrompt,
  overflowTokens: number
): { allocated: AllocatedMemoryPrompt; remainingOverflow: number } {
  let overflow = overflowTokens;
  const result = { ...allocated };

  const trimOrder: (keyof AllocatedMemoryPrompt)[] = [
    "retrievedMemoriesText",
    "triggeredLoreText",
    "rollingSummaryText",
    "pinnedMemoriesText",
    "characterMemoryText",
    "worldStateText",
  ];

  for (const key of trimOrder) {
    if (overflow <= 0) break;
    const text = result[key];
    if (!text) continue;
    const tokens = estimateTokens(text);
    if (tokens <= overflow) {
      result[key] = null;
      overflow -= tokens;
    } else {
      const keep = Math.max(0, tokens - overflow);
      result[key] = truncateTextToTokenBudget(text, keep) || null;
      overflow = 0;
    }
  }

  return { allocated: result, remainingOverflow: overflow };
}

export function estimateAllocatedMemoryTokens(allocated: AllocatedMemoryPrompt): number {
  let total = 0;
  for (const value of Object.values(allocated)) {
    if (value) total += estimateTokens(value);
  }
  return total;
}
