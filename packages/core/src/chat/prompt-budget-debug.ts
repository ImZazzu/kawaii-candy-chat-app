import { estimateMessageTokens, estimateMessagesTokens, estimateTokens } from "./token-estimator";
import type { AllocatedMemoryPrompt } from "../memory/types";
import type { InferenceMessage } from "../ai-gateway/types";
import { buildMemoryPromptSections } from "../memory/prompt-sections";

export interface PromptBudgetBreakdown {
  systemRulesTokens: number;
  characterProfileTokens: number;
  lorebookTokens: number;
  currentContextTokens: number;
  pinnedMemoryTokens: number;
  summaryTokens: number;
  retrievedMemoryTokens: number;
  recentMessageTokens: number;
  latestUserMessageTokens: number;
  totalInputTokens: number;
  effectiveBudget: number;
  planEnvelopeTokens: number;
  modelContextWindowTokens: number;
  responseReserveTokens: number;
  safetyBufferTokens: number;
  degradedSections: string[];
}

export function logPromptBudgetBreakdown(breakdown: PromptBudgetBreakdown): void {
  if (process.env.PROMPT_BUDGET_DEBUG !== "1") return;
  console.debug("[prompt-budget]", JSON.stringify(breakdown, null, 2));
}

export function computePromptBudgetBreakdown(input: {
  corePrompt: string;
  sfwGuardrail?: string | null;
  personaSection?: string | null;
  characterName: string;
  characterDescription: string;
  personality: string;
  rules: string;
  customMemory?: string | null;
  customPrompt?: string | null;
  memoryPrompt?: AllocatedMemoryPrompt | null;
  examples: InferenceMessage[];
  history: { role: string; content: string }[];
  userMessage: string;
  effectiveBudget: number;
  planEnvelopeTokens: number;
  modelContextWindowTokens: number;
  responseReserveTokens: number;
  safetyBufferTokens: number;
  degradedSections?: string[];
}): PromptBudgetBreakdown {
  const memory = input.memoryPrompt;
  const systemRulesTokens =
    estimateTokens(input.corePrompt) +
    estimateTokens(input.sfwGuardrail ?? "") +
    estimateTokens(input.personaSection ?? "");

  const characterProfileTokens =
    estimateTokens(input.characterName) +
    estimateTokens(input.characterDescription) +
    estimateTokens(input.personality) +
    estimateTokens(input.rules) +
    estimateTokens(input.customMemory ?? "") +
    estimateTokens(input.customPrompt ?? "");

  const lorebookTokens =
    estimateTokens(memory?.triggeredLoreText ?? "") +
    estimateTokens(memory?.worldInformationText ?? "") +
    estimateTokens(memory?.characterRelationshipsText ?? "") +
    estimateTokens(memory?.authorsNotesText ?? "") +
    estimateTokens(memory?.jailbreakResistanceText ?? "");

  const breakdown: PromptBudgetBreakdown = {
    systemRulesTokens,
    characterProfileTokens,
    lorebookTokens,
    currentContextTokens: estimateTokens(memory?.currentContextText ?? ""),
    pinnedMemoryTokens: estimateTokens(memory?.pinnedMemoriesText ?? ""),
    summaryTokens: estimateTokens(memory?.rollingSummaryText ?? ""),
    retrievedMemoryTokens: estimateTokens(memory?.retrievedMemoriesText ?? ""),
    recentMessageTokens: estimateMessagesTokens(input.history),
    latestUserMessageTokens: estimateMessageTokens({
      role: "user",
      content: input.userMessage,
    }),
    totalInputTokens: 0,
    effectiveBudget: input.effectiveBudget,
    planEnvelopeTokens: input.planEnvelopeTokens,
    modelContextWindowTokens: input.modelContextWindowTokens,
    responseReserveTokens: input.responseReserveTokens,
    safetyBufferTokens: input.safetyBufferTokens,
    degradedSections: input.degradedSections ?? [],
  };

  breakdown.totalInputTokens =
    breakdown.systemRulesTokens +
    breakdown.characterProfileTokens +
    breakdown.lorebookTokens +
    breakdown.currentContextTokens +
    breakdown.pinnedMemoryTokens +
    breakdown.summaryTokens +
    breakdown.retrievedMemoryTokens +
    estimateMessagesTokens(input.examples) +
    breakdown.recentMessageTokens +
    breakdown.latestUserMessageTokens +
    input.responseReserveTokens;

  return breakdown;
}

export function estimateMemorySectionTokens(memory: AllocatedMemoryPrompt | null | undefined): {
  lorebookTokens: number;
  currentContextTokens: number;
  pinnedMemoryTokens: number;
  summaryTokens: number;
  retrievedMemoryTokens: number;
} {
  if (!memory) {
    return {
      lorebookTokens: 0,
      currentContextTokens: 0,
      pinnedMemoryTokens: 0,
      summaryTokens: 0,
      retrievedMemoryTokens: 0,
    };
  }
  return {
    lorebookTokens:
      estimateTokens(memory.triggeredLoreText ?? "") +
      estimateTokens(memory.worldInformationText ?? "") +
      estimateTokens(memory.characterRelationshipsText ?? ""),
    currentContextTokens: estimateTokens(memory.currentContextText ?? ""),
    pinnedMemoryTokens: estimateTokens(memory.pinnedMemoriesText ?? ""),
    summaryTokens: estimateTokens(memory.rollingSummaryText ?? ""),
    retrievedMemoryTokens: estimateTokens(memory.retrievedMemoriesText ?? ""),
  };
}

export { buildMemoryPromptSections };
