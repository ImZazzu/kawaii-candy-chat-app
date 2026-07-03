import { expect, test } from "vitest";
import { normalizeWorldStatePatch } from "@kawaii/core/memory/world-state";

test("normalizeWorldStatePatch keeps mood and activeGoal when present", () => {
  expect(
    normalizeWorldStatePatch({
      mood: " playful ",
      activeGoal: "Find the missing key",
      location: "",
    })
  ).toEqual({
    mood: "playful",
    activeGoal: "Find the missing key",
  });
});

test("normalizeWorldStatePatch returns empty object for blank patch", () => {
  expect(normalizeWorldStatePatch({ mood: "  ", activeGoal: null })).toEqual({});
});
