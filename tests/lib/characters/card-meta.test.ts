import { test, expect } from "vitest";
import {
  formatRelativeUpdatedAt,
  isNewCharacter,
  isRecentlyUpdated,
  splitTagsForDisplay,
} from "@kawaii/core/characters/card-meta";

test("isNewCharacter returns true within seven days", () => {
  const now = new Date("2026-06-21T12:00:00Z");
  const createdAt = new Date("2026-06-18T12:00:00Z");
  expect(isNewCharacter(createdAt, now)).toBe(true);
});

test("isNewCharacter returns false after seven days", () => {
  const now = new Date("2026-06-21T12:00:00Z");
  const createdAt = new Date("2026-06-01T12:00:00Z");
  expect(isNewCharacter(createdAt, now)).toBe(false);
});

test("isRecentlyUpdated returns true for old bot edited recently", () => {
  const now = new Date("2026-06-21T12:00:00Z");
  const createdAt = new Date("2026-06-11T12:00:00Z");
  const updatedAt = new Date("2026-06-19T12:00:00Z");
  expect(isRecentlyUpdated(updatedAt, createdAt, now)).toBe(true);
});

test("isRecentlyUpdated returns false for bot still in New window", () => {
  const now = new Date("2026-06-21T12:00:00Z");
  const createdAt = new Date("2026-06-18T12:00:00Z");
  const updatedAt = new Date("2026-06-21T10:00:00Z");
  expect(isRecentlyUpdated(updatedAt, createdAt, now)).toBe(false);
});

test("isRecentlyUpdated returns false when edit is not recent", () => {
  const now = new Date("2026-06-21T12:00:00Z");
  const createdAt = new Date("2026-05-01T12:00:00Z");
  const updatedAt = new Date("2026-06-01T12:00:00Z");
  expect(isRecentlyUpdated(updatedAt, createdAt, now)).toBe(false);
});

test("isRecentlyUpdated returns false when updatedAt equals createdAt", () => {
  const now = new Date("2026-06-21T12:00:00Z");
  const createdAt = new Date("2026-05-01T12:00:00Z");
  expect(isRecentlyUpdated(createdAt, createdAt, now)).toBe(false);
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
