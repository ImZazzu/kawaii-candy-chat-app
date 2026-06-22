import { test, expect } from "vitest";
import { trimHistoryForPlan, MAX_CONTEXT_MESSAGES_CAP } from "@/lib/chat/history-window";

const makeMessages = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    role: i % 2 === 0 ? "user" : "assistant",
    content: `message-${i}`,
  }));

test("returns full history when under limit", () => {
  const history = makeMessages(5);
  expect(trimHistoryForPlan(history, 20)).toEqual(history);
});

test("returns last N messages when history exceeds limit", () => {
  const history = makeMessages(30);
  const trimmed = trimHistoryForPlan(history, 10);
  expect(trimmed).toHaveLength(10);
  expect(trimmed[0].content).toBe("message-20");
  expect(trimmed[9].content).toBe("message-29");
});

test("clamps values above cap to MAX_CONTEXT_MESSAGES_CAP", () => {
  const history = makeMessages(MAX_CONTEXT_MESSAGES_CAP + 10);
  const trimmed = trimHistoryForPlan(history, 9999);
  expect(trimmed).toHaveLength(MAX_CONTEXT_MESSAGES_CAP);
  expect(trimmed[0].content).toBe("message-10");
});

test("preserves message order", () => {
  const history = makeMessages(15);
  const trimmed = trimHistoryForPlan(history, 5);
  expect(trimmed.map((m) => m.content)).toEqual([
    "message-10",
    "message-11",
    "message-12",
    "message-13",
    "message-14",
  ]);
});
