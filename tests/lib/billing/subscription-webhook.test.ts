import { test, expect, vi, beforeEach } from "vitest";

const {
  mockIsEventProcessed,
  mockRecordEventProcessed,
  mockFulfillSubscriptionFromSession,
} = vi.hoisted(() => ({
  mockIsEventProcessed: vi.fn(),
  mockRecordEventProcessed: vi.fn(),
  mockFulfillSubscriptionFromSession: vi.fn(),
}));

vi.mock("@kawaii/core/billing/repository", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@kawaii/core/billing/repository")>();
  return {
    ...actual,
    isEventProcessed: mockIsEventProcessed,
    recordEventProcessed: mockRecordEventProcessed,
  };
});

vi.mock("@kawaii/core/billing/subscription-checkout", () => ({
  fulfillSubscriptionFromSession: mockFulfillSubscriptionFromSession,
}));

import { handleWebhookEvent } from "@kawaii/core/billing/service";

beforeEach(() => {
  vi.clearAllMocks();
  mockIsEventProcessed.mockResolvedValue(false);
  mockRecordEventProcessed.mockResolvedValue(undefined);
  mockFulfillSubscriptionFromSession.mockResolvedValue({
    planSlug: "pro",
    subscriptionId: "sub_123",
    status: "active",
  });
});

test("checkout.session.completed syncs subscription signup via fulfill", async () => {
  await handleWebhookEvent({
    id: "evt_sub_cs",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_sub_1",
        metadata: {
          type: "subscription_signup",
          userId: "user-1",
          planSlug: "pro",
        },
        status: "complete",
        subscription: "sub_123",
      },
    },
  } as never);

  expect(mockFulfillSubscriptionFromSession).toHaveBeenCalledWith("user-1", "cs_sub_1");
});
