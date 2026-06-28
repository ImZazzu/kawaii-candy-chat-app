import { test, expect } from "vitest";
import {
  formatRelativeUpdatedAt,
  isNewBot,
  splitTagsForDisplay,
} from "@/lib/bot/card-meta";

test("isNewBot returns true within seven days", () => {
  const now = new Date("2026-06-21T12:00:00Z");
  const createdAt = new Date("2026-06-18T12:00:00Z");
  expect(isNewBot(createdAt, now)).toBe(true);
});

test("isNewBot returns false after seven days", () => {
  const now = new Date("2026-06-21T12:00:00Z");
  const createdAt = new Date("2026-06-01T12:00:00Z");
  expect(isNewBot(createdAt, now)).toBe(false);
});

test("formatRelativeUpdatedAt uses compact units", () => {
  const now = new Date("2026-06-21T12:00:00Z");
  expect(formatRelativeUpdatedAt(new Date("2026-06-21T11:30:00Z"), now)).toBe("Updated 30m ago");
  expect(formatRelativeUpdatedAt(new Date("2026-06-18T12:00:00Z"), now)).toBe("Updated 3d ago");
});

test("splitTagsForDisplay returns overflow count", () => {
  expect(splitTagsForDisplay(["a", "b", "c", "d"], 3)).toEqual({
    visible: ["a", "b", "c"],
    overflow: 1,
  });
});
