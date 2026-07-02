import { test, expect } from "vitest";
import { allocateMemoryPrompt } from "@kawaii/core/memory/allocator";
import type { MemoryPromptContext } from "@kawaii/core/memory/types";
import type { PlanMemoryConfig } from "@kawaii/core/subscriptions/plan-memory";
import {
  substituteCreatorOptionalText,
  substitutePinnedContent,
  substituteTriggeredLore,
} from "@kawaii/core/chat/variables/character-text";
import type { VariableContext } from "@kawaii/core/chat/variables";

const memoryConfig: PlanMemoryConfig = {
  memoryBudgetTokens: 8000,
  recentMessageTokenBudget: 3000,
  summaryTokenBudget: 1000,
  lorebookTokenBudget: 750,
  retrievedMemoryTokenBudget: 750,
  pinnedMemoryTokenBudget: 500,
  currentContextTokenBudget: 750,
  maxLorebookEntriesInjected: 3,
  maxRetrievedMemories: 3,
  maxPinnedMemoriesStored: 25,
  maxPinnedMemoriesInjected: 5,
  autoMemoryExtractionLevel: "basic",
  memoryDepthName: "Short Memory",
  memoryDepthDescription: null,
};

const variableContext: VariableContext = {
  char: "Luna",
  char_name: "Luna",
  user: "Alex",
  user_first_name: "Alex",
  persona_name: "Alex",
  char_description: "A candy witch",
  char_personality: "Playful and warm",
  char_rules: "Stay in character",
  persona_appearance: "Tall with silver hair",
  persona_personality: "Curious",
  persona_background: "",
  persona_speaking_style: "",
  persona_pronouns: "they/them",
};

test("world information with {{user}} resolves in allocated prompt", () => {
  const worldInformation = substituteCreatorOptionalText(
    "{{user}} grew up in the capital near {{char}}'s shop.",
    variableContext
  );

  const allocated = allocateMemoryPrompt(
    {
      worldInformation,
      pinnedMemories: [],
      retrievedMemories: [],
      triggeredLore: [],
      rollingSummary: null,
      worldState: null,
      characterMemory: null,
    } satisfies MemoryPromptContext,
    memoryConfig
  );

  expect(allocated.worldInformationText).toBe(
    "Alex grew up in the capital near Luna's shop."
  );
});

test("triggered lore content with {{char}} resolves in allocated prompt", () => {
  const triggeredLore = substituteTriggeredLore(
    [
      {
        id: "lore-1",
        title: "{{char}}'s debt",
        category: "character",
        content: "{{char}} owes {{user}} a favor.",
        priority: "high",
      },
    ],
    variableContext
  );

  const allocated = allocateMemoryPrompt(
    {
      triggeredLore,
      pinnedMemories: [],
      retrievedMemories: [],
      rollingSummary: null,
      worldState: null,
      characterMemory: null,
    } satisfies MemoryPromptContext,
    memoryConfig
  );

  expect(allocated.triggeredLoreText).toContain("Luna owes Alex a favor.");
});

test("pinned memory content with {{user}} resolves in allocated prompt", () => {
  const pinnedMemories = substitutePinnedContent(
    [
      {
        category: "fact",
        content: "{{user}} promised to return tomorrow.",
        source: "user",
      },
    ],
    variableContext
  );

  const allocated = allocateMemoryPrompt(
    {
      pinnedMemories,
      retrievedMemories: [],
      triggeredLore: [],
      rollingSummary: null,
      worldState: null,
      characterMemory: null,
    } satisfies MemoryPromptContext,
    memoryConfig
  );

  expect(allocated.pinnedMemoriesText).toContain("Alex promised to return tomorrow.");
});
