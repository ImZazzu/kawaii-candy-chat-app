import { test, expect } from "vitest";
import {
  characterObjectKey,
  characterPublicUrl,
  isAllowedCharacterMediaKey,
  joinMediaPath,
} from "@kawaii/core/storage/config";

test("accepts valid bot media keys", () => {
  expect(isAllowedCharacterMediaKey("characters/clxyz123.webp")).toBe(true);
  expect(isAllowedCharacterMediaKey("characters/my-bot_1.jpg")).toBe(true);
});

test("rejects invalid bot media keys", () => {
  expect(isAllowedCharacterMediaKey("characters/../secret.txt")).toBe(false);
  expect(isAllowedCharacterMediaKey("users/abc.webp")).toBe(false);
  expect(isAllowedCharacterMediaKey("characters/abc.gif")).toBe(false);
  expect(isAllowedCharacterMediaKey("characters/abc")).toBe(false);
});

test("joinMediaPath validates path segments", () => {
  expect(joinMediaPath(["characters", "abc123.webp"])).toBe("characters/abc123.webp");
  expect(joinMediaPath(["characters", "..", "secret.txt"])).toBeNull();
  expect(joinMediaPath([])).toBeNull();
});

test("characterObjectKey builds storage key", () => {
  expect(characterObjectKey("abc123", "webp")).toBe("characters/abc123.webp");
});

test("characterPublicUrl uses local path when bucket env is unset", () => {
  const originalEndpoint = process.env.BUCKET_ENDPOINT;
  delete process.env.BUCKET_ENDPOINT;

  expect(characterPublicUrl("abc123", "png")).toBe("/uploads/characters/abc123.png");

  if (originalEndpoint) {
    process.env.BUCKET_ENDPOINT = originalEndpoint;
  }
});
