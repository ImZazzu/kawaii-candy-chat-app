import { test, expect, vi, beforeEach } from "vitest";

const {
  mockCheckoutSessionsRetrieve,
  mockSubscriptionsRetrieve,
  mockSyncSubscription,
} = vi.hoisted(() => ({
  mockCheckoutSessionsRetrieve: vi.fn(),
  mockSubscriptionsRetrieve: vi.fn(),
  mockSyncSubscription: vi.fn(),
}));

vi.mock("@kawaii/core/billing/stripe", () => ({
  getStripe: () => ({
    checkout: {
      sessions: {
        retrieve: mockCheckoutSessionsRetrieve,
      },
    },
    subscriptions: {
      retrieve: mockSubscriptionsRetrieve,
    },
  }),
}));

vi.mock("@kawaii/core/billing/subscription-sync", () => ({
  syncSubscription: mockSyncSubscription,
  resolvePlanSlugFromSubscription: vi.fn().mockResolvedValue("pro"),
}));

import {
  fulfillSubscriptionFromCheckoutSession,
  fulfillSubscriptionFromSession,
} from "@kawaii/core/billing/subscription-checkout";

beforeEach(() => {
  vi.clearAllMocks();
});

test("fulfillSubscriptionFromCheckoutSession syncs completed subscription session", async () => {
  mockSubscriptionsRetrieve.mockResolvedValue({
    id: "sub_123",
    status: "active",
    items: { data: [{ price: { id: "price_pro" } }] },
    metadata: { planSlug: "pro" },
  });

  const result = await fulfillSubscriptionFromCheckoutSession("user-1", {
    id: "cs_sub_1",
    status: "complete",
    subscription: "sub_123",
    metadata: {
      type: "subscription_signup",
      userId: "user-1",
      planSlug: "pro",
    },
  } as never);

  expect(mockSyncSubscription).toHaveBeenCalled();
  expect(result).toEqual({
    planSlug: "pro",
    subscriptionId: "sub_123",
    status: "active",
  });
});

test("fulfillSubscriptionFromCheckoutSession rejects unauthorized user", async () => {
  await expect(
    fulfillSubscriptionFromCheckoutSession("user-2", {
      id: "cs_sub_1",
      status: "complete",
      subscription: "sub_123",
      metadata: {
        type: "subscription_signup",
        userId: "user-1",
        planSlug: "pro",
      },
    } as never)
  ).rejects.toThrow("Unauthorized");
});

test("fulfillSubscriptionFromCheckoutSession rejects invalid session type", async () => {
  await expect(
    fulfillSubscriptionFromCheckoutSession("user-1", {
      id: "cs_sub_1",
      status: "complete",
      subscription: "sub_123",
      metadata: {
        type: "credit_top_up",
        userId: "user-1",
      },
    } as never)
  ).rejects.toThrow("Invalid checkout session");
});

test("fulfillSubscriptionFromSession retries until session is complete", async () => {
  mockCheckoutSessionsRetrieve
    .mockResolvedValueOnce({
      id: "cs_sub_1",
      status: "open",
      subscription: null,
      metadata: {
        type: "subscription_signup",
        userId: "user-1",
        planSlug: "pro",
      },
    })
    .mockResolvedValueOnce({
      id: "cs_sub_1",
      status: "complete",
      subscription: "sub_123",
      metadata: {
        type: "subscription_signup",
        userId: "user-1",
        planSlug: "pro",
      },
    });

  mockSubscriptionsRetrieve.mockResolvedValue({
    id: "sub_123",
    status: "active",
    items: { data: [] },
    metadata: { planSlug: "pro" },
  });

  const result = await fulfillSubscriptionFromSession("user-1", "cs_sub_1");

  expect(mockCheckoutSessionsRetrieve).toHaveBeenCalledTimes(2);
  expect(result.planSlug).toBe("pro");
});
