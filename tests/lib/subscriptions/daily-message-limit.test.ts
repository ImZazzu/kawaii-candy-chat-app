import { test, expect } from "vitest";
import { startOfDayUtc } from "@kawaii/core/subscriptions/daily-message-limit";

test("startOfDayUtc returns midnight UTC for the given date", () => {
  const date = new Date("2026-06-25T15:30:00.000Z");
  const start = startOfDayUtc(date);
  expect(start.toISOString()).toBe("2026-06-25T00:00:00.000Z");
});

test("startOfDayUtc handles UTC date boundary", () => {
  const date = new Date("2026-06-25T23:59:59.999Z");
  const start = startOfDayUtc(date);
  expect(start.toISOString()).toBe("2026-06-25T00:00:00.000Z");
});
