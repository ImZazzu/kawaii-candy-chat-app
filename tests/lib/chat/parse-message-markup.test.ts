import { test, expect } from "vitest";
import { parseChatMessageMarkup } from "@kawaii/core/chat/parse-message-markup";

test("parses a single thought section", () => {
  expect(parseChatMessageMarkup("Hello. **she thinks quietly**")).toEqual([
    { type: "text", content: "Hello. " },
    { type: "thought", content: "she thinks quietly" },
  ]);
});

test("parses multiple thought sections", () => {
  expect(parseChatMessageMarkup("Hi **one** there **two** friend")).toEqual([
    { type: "text", content: "Hi " },
    { type: "thought", content: "one" },
    { type: "text", content: " there " },
    { type: "thought", content: "two" },
    { type: "text", content: " friend" },
  ]);
});

test("leaves unclosed asterisks as plain text", () => {
  expect(parseChatMessageMarkup("Hello **unfinished thought")).toEqual([
    { type: "text", content: "Hello **unfinished thought" },
  ]);
});

test("preserves newlines inside thought sections", () => {
  expect(parseChatMessageMarkup("**line one\nline two**")).toEqual([
    { type: "thought", content: "line one\nline two" },
  ]);
});

test("returns plain text when no markup is present", () => {
  expect(parseChatMessageMarkup("Hello {{user}}. I hope they do not notice I am nervous.")).toEqual([
    { type: "text", content: "Hello {{user}}. I hope they do not notice I am nervous." },
  ]);
});

test("returns empty array for empty input", () => {
  expect(parseChatMessageMarkup("")).toEqual([]);
});
