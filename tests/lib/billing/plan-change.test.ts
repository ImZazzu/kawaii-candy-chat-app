import { test, expect, vi, beforeEach } from "vitest";

const {
  mockGetUserWithBilling,
  mockListActivePlans,
  mockGetDefaultPlanSlug,
  mockEnsurePlanStripePrice,
  mockGetStripe,
  mockUpsertBillingSubscription,
  mockUpdateUserSubscriptionTier,
} = vi.hoisted(() => ({
  mockGetUserWithBilling: vi.fn(),
  mockListActivePlans: vi.fn(),
  mockGetDefaultPlanSlug: vi.fn(),
  mockEnsurePlanStripePrice: vi.fn(),
  mockGetStripe: vi.fn(),
  mockUpsertBillingSubscription: vi.fn(),
  mockUpdateUserSubscriptionTier: vi.fn(),
}));

vi.mock("@kawaii/core/billing/repository", () => ({
  getUserWithBilling: mockGetUserWithBilling,
  upsertBillingSubscription: mockUpsertBillingSubscription,
  updateUserSubscriptionTier: mockUpdateUserSubscriptionTier,
}));

vi.mock("@kawaii/core/subscriptions/plans", () => ({
  listActivePlans: mockListActivePlans,
  getDefaultPlanSlug: mockGetDefaultPlanSlug,
}));

vi.mock("@kawaii/core/billing/stripe-catalog", () => ({
  ensurePlanStripePrice: mockEnsurePlanStripePrice,
  isValidStripePriceId: (id: string | null) => Boolean(id?.startsWith("price_")),
}));

vi.mock("@kawaii/core/billing/stripe", () => ({
  getStripe: mockGetStripe,
}));

import { validatePlanChange, changeSubscriptionPlan } from "@kawaii/core/billing/plan-change";

const plans = [
  {
    slug: "free",
    name: "Free",
    level: 0,
    isActive: true,
    priceCents: 0,
    billingInterval: null,
    stripePriceId: null,
  },
  {
    slug: "pro",
    name: "Pro",
    level: 1,
    isActive: true,
    priceCents: 999,
    billingInterval: "month",
    stripePriceId: "price_pro",
  },
  {
    slug: "premium",
    name: "Premium",
    level: 2,
    isActive: true,
    priceCents: 1999,
    billingInterval: "month",
    stripePriceId: "price_premium",
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  mockListActivePlans.mockResolvedValue(plans);
  mockGetDefaultPlanSlug.mockResolvedValue("free");
  mockEnsurePlanStripePrice.mockImplementation(async (plan: (typeof plans)[number]) => plan);
});

test("validatePlanChange rejects downgrade to free", async () => {
  mockGetUserWithBilling.mockResolvedValue({
    subscriptionTier: "pro",
    billingSubscription: {
      planSlug: "pro",
      status: "active",
      source: "stripe",
      stripeSubscriptionId: "sub_1",
      pendingPlanSlug: null,
      stripeScheduleId: null,
      currentPeriodEnd: new Date("2030-01-01"),
      cancelAtPeriodEnd: false,
    },
  });

  await expect(validatePlanChange("user-1", "free")).rejects.toThrow(
    "Use billing settings to cancel your subscription"
  );
});

test("validatePlanChange classifies upgrade direction", async () => {
  mockGetUserWithBilling.mockResolvedValue({
    subscriptionTier: "pro",
    billingSubscription: {
      planSlug: "pro",
      status: "active",
      source: "stripe",
      stripeSubscriptionId: "sub_1",
      pendingPlanSlug: null,
      stripeScheduleId: null,
      currentPeriodEnd: new Date("2030-01-01"),
      cancelAtPeriodEnd: false,
    },
  });

  const result = await validatePlanChange("user-1", "premium");
  expect(result.direction).toBe("upgrade");
});

test("validatePlanChange classifies downgrade direction", async () => {
  mockGetUserWithBilling.mockResolvedValue({
    subscriptionTier: "premium",
    billingSubscription: {
      planSlug: "premium",
      status: "active",
      source: "stripe",
      stripeSubscriptionId: "sub_1",
      pendingPlanSlug: null,
      stripeScheduleId: null,
      currentPeriodEnd: new Date("2030-01-01"),
      cancelAtPeriodEnd: false,
    },
  });

  const result = await validatePlanChange("user-1", "pro");
  expect(result.direction).toBe("downgrade");
});

test("changeSubscriptionPlan upgrades with proration", async () => {
  mockGetUserWithBilling.mockResolvedValue({
    subscriptionTier: "pro",
    billingSubscription: {
      planSlug: "pro",
      status: "active",
      source: "stripe",
      stripeSubscriptionId: "sub_1",
      pendingPlanSlug: null,
      stripeScheduleId: null,
      currentPeriodEnd: new Date("2030-01-01"),
      cancelAtPeriodEnd: false,
    },
  });

  const mockSubscriptionsUpdate = vi.fn().mockResolvedValue({
    id: "sub_1",
    status: "active",
    items: { data: [{ current_period_end: 1893456000 }] },
    latest_invoice: null,
    cancel_at_period_end: false,
  });
  const mockSubscriptionsRetrieve = vi.fn().mockResolvedValue({
    id: "sub_1",
    items: { data: [{ id: "si_1" }] },
  });

  mockGetStripe.mockReturnValue({
    subscriptions: {
      retrieve: mockSubscriptionsRetrieve,
      update: mockSubscriptionsUpdate,
    },
    subscriptionSchedules: {
      release: vi.fn(),
      cancel: vi.fn(),
    },
  });

  const result = await changeSubscriptionPlan("user-1", { planSlug: "premium" });
  expect(result).toEqual({ upgraded: true });
  expect(mockSubscriptionsUpdate).toHaveBeenCalledWith(
    "sub_1",
    expect.objectContaining({
      proration_behavior: "always_invoice",
      payment_behavior: "pending_if_incomplete",
    })
  );
  expect(mockSubscriptionsUpdate).not.toHaveBeenCalledWith(
    "sub_1",
    expect.objectContaining({ cancel_at_period_end: expect.anything() })
  );
  expect(mockUpdateUserSubscriptionTier).toHaveBeenCalledWith("user-1", "premium");
});

test("changeSubscriptionPlan clears cancel_at_period_end before pending upgrade", async () => {
  mockGetUserWithBilling.mockResolvedValue({
    subscriptionTier: "pro",
    billingSubscription: {
      planSlug: "pro",
      status: "active",
      source: "stripe",
      stripeSubscriptionId: "sub_1",
      pendingPlanSlug: null,
      stripeScheduleId: null,
      currentPeriodEnd: new Date("2030-01-01"),
      cancelAtPeriodEnd: true,
    },
  });

  const mockSubscriptionsUpdate = vi
    .fn()
    .mockResolvedValueOnce({ id: "sub_1", cancel_at_period_end: false })
    .mockResolvedValueOnce({
      id: "sub_1",
      status: "active",
      items: { data: [{ current_period_end: 1893456000 }] },
      latest_invoice: null,
      cancel_at_period_end: false,
    });
  const mockSubscriptionsRetrieve = vi.fn().mockResolvedValue({
    id: "sub_1",
    cancel_at_period_end: true,
    items: { data: [{ id: "si_1" }] },
  });

  mockGetStripe.mockReturnValue({
    subscriptions: {
      retrieve: mockSubscriptionsRetrieve,
      update: mockSubscriptionsUpdate,
    },
    subscriptionSchedules: {
      release: vi.fn(),
      cancel: vi.fn(),
    },
  });

  await changeSubscriptionPlan("user-1", { planSlug: "premium" });

  expect(mockSubscriptionsUpdate).toHaveBeenNthCalledWith(1, "sub_1", {
    cancel_at_period_end: false,
  });
  expect(mockSubscriptionsUpdate).toHaveBeenNthCalledWith(
    2,
    "sub_1",
    expect.objectContaining({
      payment_behavior: "pending_if_incomplete",
    })
  );
});

test("changeSubscriptionPlan schedules downgrade without changing tier", async () => {
  mockGetUserWithBilling.mockResolvedValue({
    subscriptionTier: "premium",
    billingSubscription: {
      planSlug: "premium",
      status: "active",
      source: "stripe",
      stripeSubscriptionId: "sub_1",
      pendingPlanSlug: null,
      stripeScheduleId: null,
      currentPeriodEnd: new Date("2030-01-01"),
      cancelAtPeriodEnd: false,
    },
  });

  const mockSchedulesUpdate = vi.fn().mockResolvedValue({});
  const mockSchedulesCreate = vi.fn().mockResolvedValue({ id: "sched_1" });
  const mockSchedulesRetrieve = vi.fn().mockResolvedValue({
    id: "sched_1",
    phases: [{ start_date: 1700000000 }],
  });

  mockGetStripe.mockReturnValue({
    subscriptions: {
      retrieve: vi.fn().mockResolvedValue({
        id: "sub_1",
        cancel_at_period_end: false,
        items: {
          data: [
            {
              id: "si_1",
              current_period_end: 1893456000,
              price: { id: "price_premium" },
            },
          ],
        },
      }),
      update: vi.fn(),
    },
    subscriptionSchedules: {
      create: mockSchedulesCreate,
      retrieve: mockSchedulesRetrieve,
      update: mockSchedulesUpdate,
      release: vi.fn(),
      cancel: vi.fn(),
    },
  });

  const result = await changeSubscriptionPlan("user-1", { planSlug: "pro" });
  expect(result).toMatchObject({ scheduled: true });
  expect(mockSchedulesCreate).toHaveBeenCalledWith({ from_subscription: "sub_1" });
  expect(mockSchedulesUpdate).toHaveBeenCalled();
  expect(mockUpdateUserSubscriptionTier).not.toHaveBeenCalled();
});
