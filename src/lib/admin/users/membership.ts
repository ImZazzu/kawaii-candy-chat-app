import * as repo from "@/lib/billing/repository";
import { getDefaultPlanSlug, listActivePlans } from "@/lib/subscriptions/plans";
import {
  adminStripeSubscriptionId,
  DEFAULT_ADMIN_MEMBERSHIP_DAYS,
} from "@/lib/admin/users/membership-constants";

export {
  ADMIN_SUBSCRIPTION_PREFIX,
  DEFAULT_ADMIN_MEMBERSHIP_DAYS,
  adminStripeSubscriptionId,
  isAdminManagedSubscription,
} from "@/lib/admin/users/membership-constants";

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

async function isPaidPlanSlug(planSlug: string) {
  const plans = await listActivePlans();
  const plan = plans.find((p) => p.slug === planSlug);
  return Boolean(plan && plan.level > 0);
}

export async function applyAdminMembership(
  userId: string,
  planSlug: string,
  membershipDays?: number
) {
  const paid = await isPaidPlanSlug(planSlug);

  if (!paid) {
    const defaultSlug = await getDefaultPlanSlug();
    await repo.deleteBillingSubscription(userId);
    return repo.updateUserSubscriptionTier(userId, defaultSlug);
  }

  const days = membershipDays ?? DEFAULT_ADMIN_MEMBERSHIP_DAYS;
  const currentPeriodEnd = addDays(new Date(), days);

  await repo.upsertBillingSubscription({
    userId,
    planSlug,
    stripeSubscriptionId: adminStripeSubscriptionId(userId),
    status: "active",
    source: "admin",
    currentPeriodEnd,
    cancelAtPeriodEnd: false,
  });

  return repo.updateUserSubscriptionTier(userId, planSlug);
}

export async function backfillAdminMembershipIfNeeded(userId: string) {
  const user = await repo.getUserWithBilling(userId);
  if (user.billingSubscription) return;

  const paid = await isPaidPlanSlug(user.subscriptionTier);
  if (!paid) return;

  await applyAdminMembership(userId, user.subscriptionTier, DEFAULT_ADMIN_MEMBERSHIP_DAYS);
}
