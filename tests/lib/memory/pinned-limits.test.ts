import { test, expect } from "vitest";
import { rankPinnedMemoriesForInjection } from "@kawaii/core/memory/pinned-ranker";

const baseDate = new Date("2026-01-01T00:00:00Z");

test("rankPinnedMemoriesForInjection prioritizes user pins over auto pins", () => {
  const pins = [
    {
      id: "auto-old",
      category: "fact",
      content: "Auto fact about dragons",
      source: "auto",
      confidence: 0.95,
      createdAt: new Date(baseDate.getTime() + 1000),
    },
    {
      id: "user-pin",
      category: "fact",
      content: "User pinned favorite café",
      source: "user",
      confidence: 1,
      createdAt: baseDate,
    },
  ];

  const ranked = rankPinnedMemoriesForInjection(pins, "Tell me about the café", 1);
  expect(ranked).toHaveLength(1);
  expect(ranked[0]?.id).toBe("user-pin");
});

test("rankPinnedMemoriesForInjection keeps all stored pins when injection cap is lower", () => {
  const pins = Array.from({ length: 8 }, (_, i) => ({
    id: `pin-${i}`,
    category: "fact",
    content: `Memory ${i}`,
    source: i % 2 === 0 ? "user" : "auto",
    confidence: 0.9,
    createdAt: new Date(baseDate.getTime() + i * 1000),
  }));

  const injected = rankPinnedMemoriesForInjection(pins, "hello", 3);
  expect(injected).toHaveLength(3);
  expect(pins).toHaveLength(8);
});
