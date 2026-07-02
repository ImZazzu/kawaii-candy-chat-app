import { test, expect } from "vitest";
import {
  getConfiguredSectionBudgetSum,
  getPlanEnvelopeAfterSafety,
  resolveEffectivePromptBudget,
  PROMPT_SAFETY_BUFFER_TOKENS,
} from "@kawaii/core/subscriptions/plan-memory";
import type { PlanMemoryConfig } from "@kawaii/core/subscriptions/plan-memory";

const premiumPlan: PlanMemoryConfig = {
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
  memoryDepthName: "Long Memory",
  memoryDepthDescription: null,
};

test("resolveEffectivePromptBudget clamps high plan to small model window", () => {
  const effective = resolveEffectivePromptBudget({
    plan: premiumPlan,
    modelContextWindowTokens: 8192,
    responseReserveTokens: 1024,
    safetyBufferTokens: PROMPT_SAFETY_BUFFER_TOKENS,
  });

  const modelCap = 8192 - 1024 - PROMPT_SAFETY_BUFFER_TOKENS;
  const planEnvelope = getPlanEnvelopeAfterSafety(premiumPlan);

  expect(effective).toBe(Math.min(planEnvelope, modelCap));
  expect(effective).toBeLessThan(planEnvelope);
});

test("resolveEffectivePromptBudget uses plan envelope when model is large", () => {
  const effective = resolveEffectivePromptBudget({
    plan: premiumPlan,
    modelContextWindowTokens: 128_000,
    responseReserveTokens: 1024,
    safetyBufferTokens: PROMPT_SAFETY_BUFFER_TOKENS,
  });

  expect(effective).toBe(getPlanEnvelopeAfterSafety(premiumPlan));
});

test("getConfiguredSectionBudgetSum adds section caps only", () => {
  expect(getConfiguredSectionBudgetSum(premiumPlan)).toBe(
    12000 + 3000 + 3000 + 4000 + 2000 + 1500
  );
});
