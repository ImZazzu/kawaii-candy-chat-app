import { test, expect } from "vitest";
import { getCharacterInitials } from "@kawaii/core/characters/avatar-utils";
import { normalizeCharacterTags, NSFW_TAG, getTagsForDisplay, formatTagLabel } from "@kawaii/core/characters/nsfw";
import { NsfwCharacterBlockedError } from "@kawaii/core/characters/errors";

test("getCharacterInitials uses first letter of first two words", () => {
  expect(getCharacterInitials("Matthew Daignault")).toBe("MD");
});

test("getCharacterInitials falls back to first two characters for single names", () => {
  expect(getCharacterInitials("Alex")).toBe("AL");
});

test("normalizeCharacterTags injects nsfw tag when enabled", () => {
  expect(normalizeCharacterTags(["fantasy", "romance"], true)).toEqual([
    "fantasy",
    "romance",
    NSFW_TAG,
  ]);
});

test("normalizeCharacterTags strips nsfw tag when disabled", () => {
  expect(normalizeCharacterTags(["fantasy", NSFW_TAG], false)).toEqual(["fantasy"]);
});

test("getTagsForDisplay hides nsfw tag when isNsfw badge is shown", () => {
  expect(getTagsForDisplay(["fantasy", NSFW_TAG], true)).toEqual(["fantasy"]);
});

test("formatTagLabel renders nsfw as NSFW", () => {
  expect(formatTagLabel(NSFW_TAG)).toBe("NSFW");
  expect(formatTagLabel("fantasy")).toBe("fantasy");
});

test("NsfwCharacterBlockedError exposes NSFW_DISABLED code", () => {
  const err = new NsfwCharacterBlockedError();
  expect(err.code).toBe("NSFW_DISABLED");
  expect(err.message).toContain("NSFW is toggled off");
});
