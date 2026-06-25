import { test, expect, vi, beforeEach } from "vitest";

const {
  mockGetDefaultPlanSlug,
  mockUpsertBillingSubscription,
  mockUpdateUserSubscriptionTier,
  mockSubscriptionsCancel,
} = vi.hoisted(() => ({
  mockGetDefaultPlanSlug: vi.fn(),
  mockUpsertBillingSubscription: vi.fn(),
  mockUpdateUserSubscriptionTier: vi.fn(),
  mockSubscriptionsCancel: vi.fn(),
}));

vi.mock("@/lib/subscriptions/plans", () => ({
  getDefaultPlanSlug: mockGetDefaultPlanSlug,
}));

vi.mock("@/lib/billing/repository", () => ({
  upsertBillingSubscription: mockUpsertBillingSubscription,
  updateUserSubscriptionTier: mockUpdateUserSubscriptionTier,
}));

vi.mock("@/lib/billing/stripe", () => ({
  getStripe: () => ({
    subscriptions: { cancel: mockSubscriptionsCancel },
  }),
}));

import { downgradeAfterPaymentFailure } from "@/lib/billing/subscription-lifecycle";

beforeEach(() => {
  vi.clearAllMocks();
  mockGetDefaultPlanSlug.mockResolvedValue("free");
  mockSubscriptionsCancel.mockResolvedValue({});
});

test("downgradeAfterPaymentFailure cancels stripe sub and moves user to free", async () => {
  const billing = {
    userId: "user-1",
    planSlug: "premium",
    stripeSubscriptionId: "sub_123",
    status: "active",
    source: "stripe",
    currentPeriodEnd: new Date("2030-01-01"),
    cancelAtPeriodEnd: false,
    pendingPlanSlug: null,
    stripeScheduleId: null,
  };

  await downgradeAfterPaymentFailure(billing as never);

  expect(mockSubscriptionsCancel).toHaveBeenCalledWith("sub_123");
  expect(mockUpsertBillingSubscription).toHaveBeenCalledWith(
    expect.objectContaining({
      userId: "user-1",
      planSlug: "free",
      status: "canceled",
    })
  );
  expect(mockUpdateUserSubscriptionTier).toHaveBeenCalledWith("user-1", "free");
  expect(mockUpsertBillingSubscription).toHaveBeenCalledWith(
    expect.objectContaining({ paymentFailedAt: expect.any(Date) })
  );
});

test("downgradeAfterPaymentFailure skips admin grants", async () => {
  const billing = {
    userId: "user-1",
    planSlug: "premium",
    stripeSubscriptionId: "admin:user-1",
    status: "active",
    source: "admin",
    currentPeriodEnd: new Date("2030-01-01"),
    cancelAtPeriodEnd: false,
    pendingPlanSlug: null,
    stripeScheduleId: null,
  };

  await downgradeAfterPaymentFailure(billing as never);

  expect(mockSubscriptionsCancel).not.toHaveBeenCalled();
  expect(mockUpdateUserSubscriptionTier).not.toHaveBeenCalled();
});
