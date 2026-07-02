import {
  MAX_CONTEXT_TOKENS_CAP,
  SAFETY_MARGIN,
} from "../chat/token-estimator";

export const PROMPT_SAFETY_BUFFER_TOKENS = 256;
export const DEFAULT_MODEL_CONTEXT_WINDOW = 8192;

export type AutoMemoryExtractionLevel = "none" | "basic" | "standard" | "advanced";

/** Admin field memoryBudgetTokens — total prompt/context envelope for one chat request. */
export interface PlanMemoryConfig {
  memoryBudgetTokens: number;
  recentMessageTokenBudget: number;
  summaryTokenBudget: number;
  lorebookTokenBudget: number;
  retrievedMemoryTokenBudget: number;
  pinnedMemoryTokenBudget: number;
  currentContextTokenBudget: number;
  maxLorebookEntriesInjected: number;
  maxRetrievedMemories: number;
  maxPinnedMemoriesStored: number;
  maxPinnedMemoriesInjected: number;
  autoMemoryExtractionLevel: AutoMemoryExtractionLevel;
  memoryDepthName: string | null;
  memoryDepthDescription: string | null;
}

export interface PlanMemoryRow {
  level: number;
  maxContextTokens: number;
  memoryBudgetTokens: number;
  recentMessageTokenBudget: number;
  summaryTokenBudget: number;
  lorebookTokenBudget: number;
  retrievedMemoryTokenBudget: number;
  pinnedMemoryTokenBudget: number;
  currentContextTokenBudget: number;
  maxLorebookEntriesInjected: number;
  maxRetrievedMemories: number;
  maxPinnedMemoriesStored: number;
  maxPinnedMemoriesInjected: number;
  autoMemoryExtractionLevel: string;
  memoryDepthName: string | null;
  memoryDepthDescription: string | null;
}

export interface ExtractionPolicy {
  enabled: boolean;
  minConfidence: number;
  allowTimeline: boolean;
  summarizeAggression: "low" | "medium" | "high";
}

const LEVEL_DEFAULTS: Record<number, Omit<PlanMemoryConfig, "memoryDepthName" | "memoryDepthDescription">> = {
  0: {
    memoryBudgetTokens: 8000,
    recentMessageTokenBudget: 3000,
    summaryTokenBudget: 1000,
    lorebookTokenBudget: 750,
    retrievedMemoryTokenBudget: 750,
    pinnedMemoryTokenBudget: 500,
    currentContextTokenBudget: 750,
    maxLorebookEntriesInjected: 1,
    maxRetrievedMemories: 1,
    maxPinnedMemoriesStored: 25,
    maxPinnedMemoriesInjected: 5,
    autoMemoryExtractionLevel: "basic",
  },
  1: {
    memoryBudgetTokens: 12000,
    recentMessageTokenBudget: 5000,
    summaryTokenBudget: 1500,
    lorebookTokenBudget: 1000,
    retrievedMemoryTokenBudget: 1000,
    pinnedMemoryTokenBudget: 750,
    currentContextTokenBudget: 1000,
    maxLorebookEntriesInjected: 3,
    maxRetrievedMemories: 3,
    maxPinnedMemoriesStored: 50,
    maxPinnedMemoriesInjected: 10,
    autoMemoryExtractionLevel: "standard",
  },
  2: {
    memoryBudgetTokens: 32000,
    recentMessageTokenBudget: 12000,
    summaryTokenBudget: 3000,
    lorebookTokenBudget: 3000,
    retrievedMemoryTokenBudget: 4000,
    pinnedMemoryTokenBudget: 2000,
    currentContextTokenBudget: 1500,
    maxLorebookEntriesInjected: 5,
    maxRetrievedMemories: 8,
    maxPinnedMemoriesStored: 100,
    maxPinnedMemoriesInjected: 15,
    autoMemoryExtractionLevel: "advanced",
  },
};

function clampTokens(value: number): number {
  return Math.min(Math.max(1, value), MAX_CONTEXT_TOKENS_CAP);
}

function parseExtractionLevel(value: string | null | undefined): AutoMemoryExtractionLevel {
  if (value === "none" || value === "basic" || value === "standard" || value === "advanced") {
    return value;
  }
  return "basic";
}

export function planRowToMemoryConfig(plan: PlanMemoryRow): PlanMemoryConfig {
  const levelDefaults = LEVEL_DEFAULTS[plan.level] ?? LEVEL_DEFAULTS[0];
  const envelope = plan.memoryBudgetTokens || plan.maxContextTokens || levelDefaults.memoryBudgetTokens;

  return {
    memoryBudgetTokens: clampTokens(envelope),
    recentMessageTokenBudget: plan.recentMessageTokenBudget || levelDefaults.recentMessageTokenBudget,
    summaryTokenBudget: plan.summaryTokenBudget || levelDefaults.summaryTokenBudget,
    lorebookTokenBudget: plan.lorebookTokenBudget || levelDefaults.lorebookTokenBudget,
    retrievedMemoryTokenBudget:
      plan.retrievedMemoryTokenBudget || levelDefaults.retrievedMemoryTokenBudget,
    pinnedMemoryTokenBudget: plan.pinnedMemoryTokenBudget || levelDefaults.pinnedMemoryTokenBudget,
    currentContextTokenBudget:
      plan.currentContextTokenBudget || levelDefaults.currentContextTokenBudget,
    maxLorebookEntriesInjected:
      plan.maxLorebookEntriesInjected || levelDefaults.maxLorebookEntriesInjected,
    maxRetrievedMemories: plan.maxRetrievedMemories || levelDefaults.maxRetrievedMemories,
    maxPinnedMemoriesStored: plan.maxPinnedMemoriesStored || levelDefaults.maxPinnedMemoriesStored,
    maxPinnedMemoriesInjected:
      plan.maxPinnedMemoriesInjected || levelDefaults.maxPinnedMemoriesInjected,
    autoMemoryExtractionLevel: parseExtractionLevel(plan.autoMemoryExtractionLevel),
    memoryDepthName: plan.memoryDepthName,
    memoryDepthDescription: plan.memoryDepthDescription,
  };
}

export function getDefaultMemoryConfigForLevel(level: number): PlanMemoryConfig {
  const defaults = LEVEL_DEFAULTS[level] ?? LEVEL_DEFAULTS[0];
  return {
    ...defaults,
    memoryDepthName: level >= 2 ? "Long Memory" : level >= 1 ? "Standard Memory" : "Short Memory",
    memoryDepthDescription: null,
  };
}

export function getPlanEnvelopeAfterSafety(plan: PlanMemoryConfig): number {
  return Math.floor(clampTokens(plan.memoryBudgetTokens) * SAFETY_MARGIN);
}

export function resolveEffectivePromptBudget(input: {
  plan: PlanMemoryConfig;
  modelContextWindowTokens: number;
  responseReserveTokens: number;
  safetyBufferTokens?: number;
}): number {
  const planEnvelope = getPlanEnvelopeAfterSafety(input.plan);
  const buffer = input.safetyBufferTokens ?? PROMPT_SAFETY_BUFFER_TOKENS;
  const modelCap = Math.max(
    1,
    input.modelContextWindowTokens - input.responseReserveTokens - buffer
  );
  return Math.min(planEnvelope, modelCap);
}

export function getConfiguredSectionBudgetSum(plan: PlanMemoryConfig): number {
  return (
    plan.recentMessageTokenBudget +
    plan.summaryTokenBudget +
    plan.lorebookTokenBudget +
    plan.retrievedMemoryTokenBudget +
    plan.pinnedMemoryTokenBudget +
    plan.currentContextTokenBudget
  );
}

export function getExtractionPolicy(level: AutoMemoryExtractionLevel): ExtractionPolicy {
  switch (level) {
    case "none":
      return { enabled: false, minConfidence: 1, allowTimeline: false, summarizeAggression: "low" };
    case "basic":
      return { enabled: true, minConfidence: 0.85, allowTimeline: false, summarizeAggression: "low" };
    case "standard":
      return { enabled: true, minConfidence: 0.7, allowTimeline: true, summarizeAggression: "medium" };
    case "advanced":
      return { enabled: true, minConfidence: 0.65, allowTimeline: true, summarizeAggression: "high" };
    default:
      return { enabled: true, minConfidence: 0.7, allowTimeline: true, summarizeAggression: "medium" };
  }
}

export function resolveModelContextWindowTokens(
  contextWindowTokens: number | null | undefined
): number {
  if (contextWindowTokens && contextWindowTokens > 0) {
    return clampTokens(contextWindowTokens);
  }
  return DEFAULT_MODEL_CONTEXT_WINDOW;
}
