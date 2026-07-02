import { test, expect } from "vitest";
import { parseOpeningMessages, parseOpeningMessagesWithVariables } from "@kawaii/core/chat/parse-example-dialogues";
import { buildFirstMessageVariableContext } from "@kawaii/core/chat/variables";

test("parseOpeningMessages treats plain text as a single assistant message", () => {
  expect(parseOpeningMessages("Hello {{user}}! I am {{char}}.")).toEqual([
    { role: "assistant", content: "Hello {{user}}! I am {{char}}." },
  ]);
});

test("parseOpeningMessages splits plain paragraphs into multiple assistant messages", () => {
  const raw = `Hello there.

*smiles* Stay a while?`;

  expect(parseOpeningMessages(raw)).toEqual([
    { role: "assistant", content: "Hello there." },
    { role: "assistant", content: "*smiles* Stay a while?" },
  ]);
});

test("parseOpeningMessages supports multiple character lines", () => {
  const raw = `Character: Hello there.
Character: *smiles* I've been waiting.`;

  expect(parseOpeningMessages(raw)).toEqual([
    { role: "assistant", content: "Hello there." },
    { role: "assistant", content: "*smiles* I've been waiting." },
  ]);
});

test("parseOpeningMessages still supports legacy Assistant prefix", () => {
  const raw = `Assistant: Hello there.`;

  expect(parseOpeningMessages(raw)).toEqual([
    { role: "assistant", content: "Hello there." },
  ]);
});

test("parseOpeningMessages caps total messages at ten", () => {
  const lines: string[] = [];
  for (let i = 1; i <= 12; i++) {
    lines.push(`Character: Line ${i}`);
  }

  expect(parseOpeningMessages(lines.join("\n"))).toHaveLength(10);
});

test("buildFirstMessageVariableContext falls back when persona is missing", () => {
  const context = buildFirstMessageVariableContext(
    {
      name: "Luna",
      description: "A mage",
      systemPrompt: "Mysterious",
      rules: "Stay in character",
    },
    null
  );

  expect(context.user).toBe("You");
  expect(context.char).toBe("Luna");
});

test("parseOpeningMessagesWithVariables substitutes variables", () => {
  const raw = `Character: Hello {{user}}`;

  expect(
    parseOpeningMessagesWithVariables(raw, {
      char: "Luna",
      char_name: "Luna",
      user: "Kai",
      user_first_name: "Kai",
      persona_name: "Kai",
      char_description: "",
      char_personality: "",
      char_rules: "",
      persona_appearance: "",
      persona_personality: "",
      persona_background: "",
      persona_speaking_style: "",
      persona_pronouns: "",
    })
  ).toEqual([{ role: "assistant", content: "Hello Kai" }]);
});
