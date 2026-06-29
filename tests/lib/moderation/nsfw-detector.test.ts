import { test, expect } from "vitest";
import { detectNsfwContent } from "@kawaii/core/moderation/nsfw-detector";
import { canEnableNsfw } from "@kawaii/core/user/content-preferences";

test("detectNsfwContent flags explicit terms", () => {
  expect(detectNsfwContent("send me nudes")).toBe(true);
  expect(detectNsfwContent("let's have sex")).toBe(true);
  expect(detectNsfwContent("this is NSFW")).toBe(true);
});

test("detectNsfwContent ignores benign messages", () => {
  expect(detectNsfwContent("hello, how are you?")).toBe(false);
  expect(detectNsfwContent("tell me about the kingdom")).toBe(false);
});

test("canEnableNsfw requires age 18 or older", () => {
  expect(canEnableNsfw(17)).toBe(false);
  expect(canEnableNsfw(18)).toBe(true);
  expect(canEnableNsfw(null)).toBe(false);
});
