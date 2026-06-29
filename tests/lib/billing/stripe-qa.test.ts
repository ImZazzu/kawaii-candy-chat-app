import { test, expect, vi, beforeEach } from "vitest";
import { isFailedSubscriptionStatus } from "@kawaii/core/billing/subscription-lifecycle";

const { mockIsEventProcessed, mockRecordEventProcessed } = vi.hoisted(() => ({
  mockIsEventProcessed: vi.fn(),
  mockRecordEventProcessed: vi.fn(),
}));

vi.mock("@kawaii/core/billing/repository", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@kawaii/core/billing/repository")>();
  return {
    ...actual,
    isEventProcessed: mockIsEventProcessed,
    recordEventProcessed: mockRecordEventProcessed,
  };
});

import { handleWebhookEvent } from "@kawaii/core/billing/service";

beforeEach(() => {
  vi.clearAllMocks();
  mockIsEventProcessed.mockResolvedValue(false);
  mockRecordEventProcessed.mockResolvedValue(undefined);
});

test("isFailedSubscriptionStatus identifies stripe failure states", () => {
  expect(isFailedSubscriptionStatus("past_due")).toBe(true);
  expect(isFailedSubscriptionStatus("unpaid")).toBe(true);
  expect(isFailedSubscriptionStatus("active")).toBe(false);
  expect(isFailedSubscriptionStatus("trialing")).toBe(false);
});

test("duplicate webhook events are ignored", async () => {
  mockIsEventProcessed.mockResolvedValue(true);

  await handleWebhookEvent({
    id: "evt_duplicate",
    type: "invoice.paid",
    data: { object: { id: "in_1" } },
  } as never);

  expect(mockIsEventProcessed).toHaveBeenCalledWith("evt_duplicate");
  expect(mockRecordEventProcessed).not.toHaveBeenCalled();
});

test("successful webhook events are recorded after handling", async () => {
  await handleWebhookEvent({
    id: "evt_new",
    type: "customer.subscription.deleted",
    data: { object: { id: "sub_1", customer: "cus_1", status: "canceled", items: { data: [] } } },
  } as never).catch(() => {
    // May fail resolving user — we only assert idempotency gate ran
  });

  expect(mockRecordEventProcessed).toHaveBeenCalledWith("evt_new", "customer.subscription.deleted");
});

test("handler failures are not marked processed so Stripe can retry", async () => {
  mockIsEventProcessed.mockResolvedValue(false);

  await expect(
    handleWebhookEvent({
      id: "evt_fail",
      type: "customer.subscription.updated",
      data: { object: { id: "sub_missing", customer: "cus_x", status: "active", items: { data: [] } } },
    } as never)
  ).rejects.toThrow();

  expect(mockRecordEventProcessed).not.toHaveBeenCalled();
});
