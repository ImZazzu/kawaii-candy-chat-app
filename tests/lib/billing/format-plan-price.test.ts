import { test, expect } from "vitest";
import { formatPlanPrice } from "@kawaii/core/billing/format-plan-price";

test("formatPlanPrice shows dollar amount for free plans", () => {
  expect(formatPlanPrice(0, null)).toBe("$0");
  expect(formatPlanPrice(null, "month")).toBe("$0/month");
});

test("formatPlanPrice formats paid plans", () => {
  expect(formatPlanPrice(999, "month")).toBe("$9.99/month");
});
