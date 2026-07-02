import { test, expect } from "vitest";
import { parseExampleDialogues, parseExampleDialoguesWithVariables } from "@kawaii/core/chat/parse-example-dialogues";

test("parses User/Character prefixed lines", () => {
  const raw = `User: Hello
Character: Hi there!
User: How are you?
Character: Doing great.`;

  expect(parseExampleDialogues(raw)).toEqual([
    { role: "user", content: "Hello" },
    { role: "assistant", content: "Hi there!" },
    { role: "user", content: "How are you?" },
    { role: "assistant", content: "Doing great." },
  ]);
});

test("still parses legacy Assistant prefix", () => {
  const raw = `User: Hello
Assistant: Hi there!`;

  expect(parseExampleDialogues(raw)).toEqual([
    { role: "user", content: "Hello" },
    { role: "assistant", content: "Hi there!" },
  ]);
});

test("parses {{user}} and {{char}} prefixes", () => {
  const raw = `{{user}}: Hey
{{char}}: Hello back`;

  expect(parseExampleDialogues(raw)).toEqual([
    { role: "user", content: "Hey" },
    { role: "assistant", content: "Hello back" },
  ]);
});

test("supports multiline character content", () => {
  const raw = `User: Tell me a story
Character: Once upon a time
there was a dragon.`;

  expect(parseExampleDialogues(raw)).toEqual([
    { role: "user", content: "Tell me a story" },
    { role: "assistant", content: "Once upon a time\nthere was a dragon." },
  ]);
});

test("skips lines before the first role prefix", () => {
  const raw = `Orphan line with no prefix
User: Hello
Character: Hi`;

  expect(parseExampleDialogues(raw)).toEqual([
    { role: "user", content: "Hello" },
    { role: "assistant", content: "Hi" },
  ]);
});

test("treats unprefixed lines as continuation of current role", () => {
  const raw = `User: Hello
This continues the user message
Character: Hi`;

  expect(parseExampleDialogues(raw)).toEqual([
    { role: "user", content: "Hello\nThis continues the user message" },
    { role: "assistant", content: "Hi" },
  ]);
});

test("returns empty array for blank input", () => {
  expect(parseExampleDialogues("")).toEqual([]);
  expect(parseExampleDialogues("   \n  ")).toEqual([]);
});

test("caps at six assistant turns", () => {
  const lines: string[] = [];
  for (let i = 1; i <= 8; i++) {
    lines.push(`User: Message ${i}`);
    lines.push(`Character: Reply ${i}`);
  }

  const result = parseExampleDialogues(lines.join("\n"));
  const assistantTurns = result.filter((m) => m.role === "assistant").length;
  expect(assistantTurns).toBe(6);
});

test("substitutes variables in example content after parsing prefixes", () => {
  const raw = `{{user}}: Hello {{user}}
{{char}}: Hi {{user}}`;

  expect(
    parseExampleDialoguesWithVariables(raw, {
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
  ).toEqual([
    { role: "user", content: "Hello Kai" },
    { role: "assistant", content: "Hi Kai" },
  ]);
});
