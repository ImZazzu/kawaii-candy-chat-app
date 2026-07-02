import { test, expect } from "vitest";
import {
  allocateMemoryPrompt,
  formatCurrentContext,
  getMemoryBudgetSlices,
} from "@kawaii/core/memory/allocator";
import type { MemoryPromptContext } from "@kawaii/core/memory/types";
import type { PlanMemoryConfig } from "@kawaii/core/subscriptions/plan-memory";

const freeMemoryConfig: PlanMemoryConfig = {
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
  memoryDepthName: "Short Memory",
  memoryDepthDescription: null,
};
test("formatCurrentContext merges world state and character memory", () => {
  const text = formatCurrentContext(
    {
      location: "Moonlit café",
      timeOfDay: "Evening",
      mood: "Warm",
      plotThreads: ["Find the lost charm"],
    },
    {
      relationship: "Childhood friends",
      emotionalState: "Nostalgic",
    }
  );

  expect(text).toContain("Location: Moonlit café");
  expect(text).toContain("Time: Evening");
  expect(text).toContain("Relationship to user: Childhood friends");
  expect(text).toContain("Open threads: Find the lost charm");
});

test("allocateMemoryPrompt emits currentContextText without scenario slice", () => {
  const context: MemoryPromptContext = {
    worldState: { location: "Harbor", mood: "Tense" },
    characterMemory: { emotionalState: "Anxious" },
    pinnedMemories: [],
    retrievedMemories: [],
    triggeredLore: [],
    rollingSummary: null,
  };

  const allocated = allocateMemoryPrompt(context, freeMemoryConfig);

  expect(allocated.currentContextText).toContain("Location: Harbor");
  expect(allocated.currentContextText).toContain("Emotional state: Anxious");
  expect(allocated).not.toHaveProperty("scenarioText");
  expect(allocated).not.toHaveProperty("worldStateText");
  expect(allocated).not.toHaveProperty("characterMemoryText");
});

test("getMemoryBudgetSlices uses separate lorebook and semantic retrieval caps", () => {
  const slices = getMemoryBudgetSlices(freeMemoryConfig);
  expect(slices.lorebook).toBe(750);
  expect(slices.retrieved).toBe(750);
  expect(slices.lorebook).not.toBe(slices.pinned);
});