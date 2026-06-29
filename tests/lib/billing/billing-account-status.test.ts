import { test, expect } from "vitest";
import {
  deriveSubscriptionDisplayStatus,
  resolveAccessTierAfterSync,
  shouldSkipTierPromotionOnPastDue,
} from "@kawaii/core/billing/billing-account-status";

test("deriveSubscriptionDisplayStatus returns renewing by default", () => {
  expect(
    deriveSubscriptionDisplayStatus({
      isAdminGrant: false,
      cancelAtPeriodEnd: false,
      pendingPlanSlug: null,
    })
  ).toBe("renewing");
});

test("deriveSubscriptionDisplayStatus returns ending when canceling", () => {
  expect(
    deriveSubscriptionDisplayStatus({
      isAdminGrant: false,
      cancelAtPeriodEnd: true,
      pendingPlanSlug: null,
    })
  ).toBe("ending");
});

test("deriveSubscriptionDisplayStatus returns changing when downgrade pending", () => {
  expect(
    deriveSubscriptionDisplayStatus({
      isAdminGrant: false,
      cancelAtPeriodEnd: false,
      pendingPlanSlug: "pro",
    })
  ).toBe("changing");
});

test("deriveSubscriptionDisplayStatus returns renewing for active admin grants", () => {
  expect(
    deriveSubscriptionDisplayStatus({
      isAdminGrant: true,
      cancelAtPeriodEnd: false,
      pendingPlanSlug: null,
    })
  ).toBe("renewing");
});

test("deriveSubscriptionDisplayStatus returns ending for canceling admin grants", () => {
  expect(
    deriveSubscriptionDisplayStatus({
      isAdminGrant: true,
      cancelAtPeriodEnd: true,
      pendingPlanSlug: null,
    })
  ).toBe("ending");
});

test("resolveAccessTierAfterSync keeps tier during scheduled downgrade", () => {
  const result = resolveAccessTierAfterSync({
    subscriptionStatus: "active",
    stripePlanSlug: "premium",
    pendingPlanSlug: "pro",
    currentUserTier: "premium",
    defaultSlug: "free",
  });

  expect(result).toEqual({ accessTier: "premium", clearPending: false });
});

test("resolveAccessTierAfterSync applies pending tier when stripe price matches", () => {
  const result = resolveAccessTierAfterSync({
    subscriptionStatus: "active",
    stripePlanSlug: "pro",
    pendingPlanSlug: "pro",
    currentUserTier: "premium",
    defaultSlug: "free",
  });

  expect(result).toEqual({ accessTier: "pro", clearPending: true });
});

test("shouldSkipTierPromotionOnPastDue blocks unpaid upgrade promotion", () => {
  expect(
    shouldSkipTierPromotionOnPastDue({
      status: "past_due",
      stripePlanSlug: "premium",
      currentUserTier: "pro",
      stripePlanLevel: 2,
      currentTierLevel: 1,
    })
  ).toBe(true);
});

test("shouldSkipTierPromotionOnPastDue allows same-tier sync", () => {
  expect(
    shouldSkipTierPromotionOnPastDue({
      status: "past_due",
      stripePlanSlug: "pro",
      currentUserTier: "pro",
      stripePlanLevel: 1,
      currentTierLevel: 1,
    })
  ).toBe(false);
});
