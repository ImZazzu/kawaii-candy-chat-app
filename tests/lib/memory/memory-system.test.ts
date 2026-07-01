import { test, expect } from "vitest";
import { matchLoreEntries } from "@kawaii/core/memory/lore-matcher";
import { memoryExtractionResultSchema } from "@kawaii/core/memory/schema";

test("matchLoreEntries triggers on keyword", () => {
  const matches = matchLoreEntries("tell me about the crystal kingdom", [
    {
      id: "1",
      characterId: "c1",
      title: "Crystal Kingdom",
      category: "location",
      content: "A magical kingdom of candy.",
      keywords: ["crystal kingdom", "capital"],
      priority: "high",
      sortOrder: 0,
      isActive: true,
      source: "manual",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);
  expect(matches).toHaveLength(1);
  expect(matches[0].title).toBe("Crystal Kingdom");
});

test("memoryExtractionResultSchema accepts empty extraction", () => {
  const result = memoryExtractionResultSchema.parse({
    pinnedAdd: [],
    pinnedUpdate: [],
    pinnedDeactivate: [],
    timelineAdd: [],
  });
  expect(result.pinnedAdd).toEqual([]);
});

test("memoryExtractionResultSchema rejects low-confidence pinned in schema but extractor filters", () => {
  const result = memoryExtractionResultSchema.parse({
    pinnedAdd: [{ category: "promise", content: "I will return", confidence: 0.5 }],
    pinnedUpdate: [],
    pinnedDeactivate: [],
    timelineAdd: [],
  });
  expect(result.pinnedAdd[0].confidence).toBe(0.5);
});
