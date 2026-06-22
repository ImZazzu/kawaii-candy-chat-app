import { test, expect } from "vitest";
import {
  botObjectKey,
  botPublicUrl,
  isAllowedBotMediaKey,
  joinMediaPath,
} from "@/lib/storage/config";

test("accepts valid bot media keys", () => {
  expect(isAllowedBotMediaKey("bots/clxyz123.webp")).toBe(true);
  expect(isAllowedBotMediaKey("bots/my-bot_1.jpg")).toBe(true);
});

test("rejects invalid bot media keys", () => {
  expect(isAllowedBotMediaKey("bots/../secret.txt")).toBe(false);
  expect(isAllowedBotMediaKey("users/abc.webp")).toBe(false);
  expect(isAllowedBotMediaKey("bots/abc.gif")).toBe(false);
  expect(isAllowedBotMediaKey("bots/abc")).toBe(false);
});

test("joinMediaPath validates path segments", () => {
  expect(joinMediaPath(["bots", "abc123.webp"])).toBe("bots/abc123.webp");
  expect(joinMediaPath(["bots", "..", "secret.txt"])).toBeNull();
  expect(joinMediaPath([])).toBeNull();
});

test("botObjectKey builds storage key", () => {
  expect(botObjectKey("abc123", "webp")).toBe("bots/abc123.webp");
});

test("botPublicUrl uses local path when bucket env is unset", () => {
  const originalEndpoint = process.env.BUCKET_ENDPOINT;
  delete process.env.BUCKET_ENDPOINT;

  expect(botPublicUrl("abc123", "png")).toBe("/uploads/bots/abc123.png");

  if (originalEndpoint) {
    process.env.BUCKET_ENDPOINT = originalEndpoint;
  }
});
