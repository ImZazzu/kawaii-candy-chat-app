import { test, expect } from "vitest";
import { trimHistoryToTokenBudget } from "@kawaii/core/chat/context-budget";
import {
  estimateMessageTokens,
  estimateTokens,
  effectiveTokenBudget,
  truncateTextToTokenBudget,
} from "@kawaii/core/chat/token-estimator";

const makeMessages = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    role: i % 2 === 0 ? "user" : "assistant",
    content: `message-${i}`,
  }));

test("estimateTokens uses conservative chars divisor", () => {
  expect(estimateTokens("")).toBe(0);
  expect(estimateTokens("abcd")).toBe(2);
  expect(estimateTokens("a".repeat(35))).toBe(10);
});

test("effectiveTokenBudget applies safety margin", () => {
  expect(effectiveTokenBudget(10_000)).toBe(8500);
});

test("trimHistoryToTokenBudget keeps newest messages within budget", () => {
  const history = makeMessages(30);
  const budget = estimateMessageTokens(history[29]) + estimateMessageTokens(history[28]);
  const trimmed = trimHistoryToTokenBudget(history, budget);
  expect(trimmed).toHaveLength(2);
  expect(trimmed[0].content).toBe("message-28");
  expect(trimmed[1].content).toBe("message-29");
});

test("trimHistoryToTokenBudget returns empty when budget is zero", () => {
  expect(trimHistoryToTokenBudget(makeMessages(5), 0)).toEqual([]);
});

test("truncateTextToTokenBudget keeps prefix under budget", () => {
  const text = "a".repeat(100);
  const truncated = truncateTextToTokenBudget(text, 5);
  expect(truncateTextToTokenBudget(text, 5).length).toBeLessThan(text.length);
  expect(estimateTokens(truncated)).toBeLessThanOrEqual(5);
});
