import { test, expect, vi, beforeEach } from "vitest";

const {
  mockMarkEventProcessed,
  mockGetPlanByStripePriceId,
  mockGetBillingSubscriptionByStripeId,
  mockGetUserByStripeCustomerId,
  mockGrantCredits,
} = vi.hoisted(() => ({
  mockMarkEventProcessed: vi.fn(),
  mockGetPlanByStripePriceId: vi.fn(),
  mockGetBillingSubscriptionByStripeId: vi.fn(),
  mockGetUserByStripeCustomerId: vi.fn(),
  mockGrantCredits: vi.fn(),
}));

vi.mock("@/lib/billing/repository", () => ({
  markEventProcessed: mockMarkEventProcessed,
  getPlanByStripePriceId: mockGetPlanByStripePriceId,
  getBillingSubscriptionByStripeId: mockGetBillingSubscriptionByStripeId,
  getUserByStripeCustomerId: mockGetUserByStripeCustomerId,
}));

vi.mock("@/lib/credits/credit-service", () => ({
  grantCredits: mockGrantCredits,
}));

import { handleWebhookEvent } from "@/lib/billing/service";

beforeEach(() => {
  vi.clearAllMocks();
  mockMarkEventProcessed.mockResolvedValue(true);
});

test("payment_intent.succeeded grants top-up credits once", async () => {
  mockGrantCredits.mockResolvedValue({ granted: true, balance: 120 });

  await handleWebhookEvent({
    id: "evt_1",
    type: "payment_intent.succeeded",
    data: {
      object: {
        id: "pi_123",
        metadata: {
          type: "credit_top_up",
          userId: "user-1",
          packSlug: "starter-100",
          credits: "100",
        },
      },
    },
  } as never);

  expect(mockGrantCredits).toHaveBeenCalledWith(
    "user-1",
    100,
    "top_up",
    "pi_123",
    "Credit top-up: starter-100"
  );
});
