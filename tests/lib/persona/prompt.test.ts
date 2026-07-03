import { test, expect } from "vitest";
import {
  formatPersonaForPrompt,
  buildUserPersonaPromptSection,
  truncatePersonaForBudget,
} from "@kawaii/core/persona/prompt";
import { estimateTokens } from "@kawaii/core/chat/token-estimator";

test("formatPersonaForPrompt includes required fields", () => {
  const text = formatPersonaForPrompt({
    name: "Kai",
    appearance: "Silver hair",
    personality: "Brave",
  });

  expect(text).toContain("[USER PERSONA]");
  expect(text).toContain("Name: Kai");
  expect(text).toContain("Appearance: Silver hair");
  expect(text).toContain("Personality: Brave");
  expect(text).not.toContain("Background:");
  expect(text).not.toContain("Speaking style:");
});

test("formatPersonaForPrompt includes optional fields when present", () => {
  const text = formatPersonaForPrompt({
    name: "Kai",
    appearance: "Silver hair",
    personality: "Brave",
    background: "A scholar",
    speakingStyle: "Formal",
  });

  expect(text).toContain("Background: A scholar");
  expect(text).toContain("Speaking style: Formal");
});

test("buildUserPersonaPromptSection returns null for empty persona", () => {
  expect(buildUserPersonaPromptSection(null)).toBeNull();
  expect(buildUserPersonaPromptSection({ name: "  ", appearance: "x", personality: "y" })).toBeNull();
});

test("truncatePersonaForBudget clears fields to empty strings, not null", () => {
  const persona = {
    name: "Kai",
    appearance: "A very long appearance description that uses many tokens",
    personality: "A very long personality description that uses many tokens",
    background: "Some background",
    speakingStyle: "Casual",
    pronouns: "they/them",
  };

  const truncated = truncatePersonaForBudget(persona, 10_000, estimateTokens);

  expect(truncated.appearance).toBe("");
  expect(truncated.personality).toBe("");
  expect(() => formatPersonaForPrompt(truncated)).not.toThrow();
  expect(formatPersonaForPrompt(truncated)).toContain("Name: Kai");
});
