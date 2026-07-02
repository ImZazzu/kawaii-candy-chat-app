import { test, expect } from "vitest";
import { buildMemoryPromptSections } from "@kawaii/core/memory/prompt-sections";
import type { AllocatedMemoryPrompt } from "@kawaii/core/memory/types";

test("buildMemoryPromptSections includes Current Context and omits Scenario", () => {
  const allocated: AllocatedMemoryPrompt = {
    currentContextText: "Location: Candy shop\nMood: Cozy",
    pinnedMemoriesText: null,
    retrievedMemoriesText: null,
    triggeredLoreText: "[Café]\nA famous sweet shop.",
    rollingSummaryText: "They met at the café.",
    worldInformationText: "A candy-themed city.",
    characterRelationshipsText: null,
    authorsNotesText: null,
    jailbreakResistanceText: null,
  };

  const sections = buildMemoryPromptSections(allocated);
  const joined = sections.join("\n");

  expect(joined).toContain("[Current Context]");
  expect(joined).toContain("Location: Candy shop");
  expect(joined).not.toContain("[Scenario]");
  expect(joined.indexOf("[World Information]")).toBeLessThan(joined.indexOf("[Triggered Lore]"));
  expect(joined.indexOf("[Triggered Lore]")).toBeLessThan(joined.indexOf("[Current Context]"));
  expect(joined.indexOf("[Current Context]")).toBeLessThan(joined.indexOf("[Conversation Summary]"));
});
