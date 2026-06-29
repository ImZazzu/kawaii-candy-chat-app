import { test, expect } from "vitest";
import { substituteVariables } from "@kawaii/core/chat/variables/substitute";

const context = {
  char: "Luna",
  char_name: "Luna",
  user: "Kai Morgan",
  user_first_name: "Kai",
  persona_name: "Kai Morgan",
  char_description: "A rogue mage",
  char_personality: "Witty",
  char_rules: "No fourth wall",
  persona_appearance: "Tall",
  persona_personality: "Brave",
  persona_background: "",
  persona_speaking_style: "",
  persona_pronouns: "they/them",
};

test("replaces known tokens globally", () => {
  const text = "Hello {{user}}, I am {{char}}.";
  expect(substituteVariables(text, context)).toBe("Hello Kai Morgan, I am Luna.");
});

test("resolves aliases to the same values", () => {
  const text = "{{char_name}} meets {{persona_name}}";
  expect(substituteVariables(text, context)).toBe("Luna meets Kai Morgan");
});

test("is case-insensitive for token keys", () => {
  const text = "{{USER}} and {{Char}}";
  expect(substituteVariables(text, context)).toBe("Kai Morgan and Luna");
});

test("leaves unknown tokens intact", () => {
  const text = "Hello {{unknown_token}}";
  expect(substituteVariables(text, context)).toBe("Hello {{unknown_token}}");
});

test("replaces empty optional fields with empty string", () => {
  const text = "Background: {{persona_background}}";
  expect(substituteVariables(text, context)).toBe("Background: ");
});

test("returns empty string unchanged", () => {
  expect(substituteVariables("", context)).toBe("");
});
