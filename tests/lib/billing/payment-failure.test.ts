import { test, expect, vi, beforeEach } from "vitest";

const {
  mockIsEventProcessed,
  mockRecordEventProcessed,
  mockGetBillingSubscriptionByStripeId,
  mockDowngradeAfterPaymentFailure,
} = vi.hoisted(() => ({
  mockIsEventProcessed: vi.fn(),
  mockRecordEventProcessed: vi.fn(),
  mockGetBillingSubscriptionByStripeId: vi.fn(),
  mockDowngradeAfterPaymentFailure: vi.fn(),
}));

vi.mock("@kawaii/core/billing/repository", () => ({
  isEventProcessed: mockIsEventProcessed,
  recordEventProcessed: mockRecordEventProcessed,
  getBillingSubscriptionByStripeId: mockGetBillingSubscriptionByStripeId,
  getPlanByStripePriceId: vi.fn(),
  getUserByStripeCustomerId: vi.fn(),
}));

vi.mock("@kawaii/core/billing/subscription-lifecycle", () => ({
  downgradeAfterPaymentFailure: mockDowngradeAfterPaymentFailure,
  isFailedSubscriptionStatus: (status: string) =>
    ["past_due", "unpaid", "incomplete_expired"].includes(status),
}));

vi.mock("@kawaii/core/credits/credit-service", () => ({
  grantCredits: vi.fn(),
}));

import { handleWebhookEvent } from "@kawaii/core/billing/service";

beforeEach(() => {
  vi.clearAllMocks();
  mockIsEventProcessed.mockResolvedValue(false);
  mockRecordEventProcessed.mockResolvedValue(undefined);
});

test("invoice.payment_failed immediately downgrades subscription", async () => {
  const billing = {
    userId: "user-1",
    planSlug: "pro",
    stripeSubscriptionId: "sub_123",
    source: "stripe",
    user: { id: "user-1" },
  };
  mockGetBillingSubscriptionByStripeId.mockResolvedValue(billing);

  await handleWebhookEvent({
    id: "evt_fail",
    type: "invoice.payment_failed",
    data: {
      object: {
        id: "in_123",
        parent: {
          type: "subscription_details",
          subscription_details: { subscription: "sub_123" },
        },
      },
    },
  } as never);

  expect(mockDowngradeAfterPaymentFailure).toHaveBeenCalledWith(billing);
});
