import type Stripe from "stripe";
import { getDefaultPlanSlug, listActivePlans } from "@/lib/subscriptions/plans";
import {
  resolveAccessTierAfterSync,
  shouldSkipTierPromotionOnPastDue,
} from "./billing-account-status";
import {
  downgradeAfterPaymentFailure,
  isFailedSubscriptionStatus,
} from "./subscription-lifecycle";
import { getSubscriptionPeriodEnd } from "./stripe-helpers";
import * as repo from "./repository";

export async function resolvePlanSlugFromSubscription(
  subscription: Stripe.Subscription
): Promise<string> {
  const priceId = subscription.items.data[0]?.price?.id;
  if (priceId) {
    const plan = await repo.getPlanByStripePriceId(priceId);
    if (plan) return plan.slug;
  }
  return subscription.metadata.planSlug ?? (await getDefaultPlanSlug());
}

export async function syncSubscription(subscription: Stripe.Subscription, userId?: string) {
  const resolvedUserId =
    userId ??
    subscription.metadata.userId ??
    (subscription.customer
      ? (await repo.getUserByStripeCustomerId(
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer.id
        ))?.id
      : undefined);

  if (!resolvedUserId) {
    throw new Error("Could not resolve user for subscription");
  }

  const user = await repo.getUserWithBilling(resolvedUserId);
  const billing = user.billingSubscription;

  if (isFailedSubscriptionStatus(subscription.status) && billing?.source === "stripe") {
    await downgradeAfterPaymentFailure(billing, { cancelInStripe: false });
    return;
  }

  const planSlug = await resolvePlanSlugFromSubscription(subscription);
  const defaultSlug = await getDefaultPlanSlug();
  const plans = await listActivePlans();

  const pendingPlanSlug = billing?.pendingPlanSlug ?? null;
  const { accessTier, clearPending } = resolveAccessTierAfterSync({
    subscriptionStatus: subscription.status,
    stripePlanSlug: planSlug,
    pendingPlanSlug,
    currentUserTier: user.subscriptionTier,
    defaultSlug,
  });

  const stripePlan = plans.find((p) => p.slug === planSlug);
  const currentTierPlan = plans.find((p) => p.slug === user.subscriptionTier);
  const skipTierUpdate = shouldSkipTierPromotionOnPastDue({
    status: subscription.status,
    stripePlanSlug: planSlug,
    currentUserTier: user.subscriptionTier,
    stripePlanLevel: stripePlan?.level ?? 0,
    currentTierLevel: currentTierPlan?.level ?? 0,
  });

  const isActiveSub = ["active", "trialing"].includes(subscription.status);

  await repo.upsertBillingSubscription({
    userId: resolvedUserId,
    planSlug,
    stripeSubscriptionId: subscription.id,
    status: subscription.status,
    source: "stripe",
    currentPeriodEnd: getSubscriptionPeriodEnd(subscription),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    pendingPlanSlug: clearPending ? null : pendingPlanSlug,
    stripeScheduleId: clearPending ? null : (billing?.stripeScheduleId ?? null),
    paymentFailedAt: isActiveSub ? null : (billing?.paymentFailedAt ?? null),
  });

  if (!skipTierUpdate) {
    await repo.updateUserSubscriptionTier(resolvedUserId, accessTier);
  }
}
