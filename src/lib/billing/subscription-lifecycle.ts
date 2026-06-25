import { getDefaultPlanSlug } from "@/lib/subscriptions/plans";
import { isStripeManagedSubscription } from "./plan-change";
import { getStripe } from "./stripe";
import * as repo from "./repository";

type BillingRecord = NonNullable<
  Awaited<ReturnType<typeof repo.getUserWithBilling>>["billingSubscription"]
>;

export async function downgradeAfterPaymentFailure(
  billing: BillingRecord,
  options?: { cancelInStripe?: boolean }
) {
  if (billing.source === "admin" || !isStripeManagedSubscription(billing)) {
    return;
  }

  const defaultSlug = await getDefaultPlanSlug();

  if (options?.cancelInStripe !== false) {
    const stripe = getStripe();
    try {
      await stripe.subscriptions.cancel(billing.stripeSubscriptionId);
    } catch {
      // Subscription may already be canceled by Stripe or a prior handler.
    }
  }

  await repo.upsertBillingSubscription({
    userId: billing.userId,
    planSlug: defaultSlug,
    stripeSubscriptionId: billing.stripeSubscriptionId,
    status: "canceled",
    source: "stripe",
    currentPeriodEnd: billing.currentPeriodEnd,
    cancelAtPeriodEnd: false,
    pendingPlanSlug: null,
    stripeScheduleId: null,
    paymentFailedAt: new Date(),
  });
  await repo.updateUserSubscriptionTier(billing.userId, defaultSlug);
}

export function isFailedSubscriptionStatus(status: string): boolean {
  return ["past_due", "unpaid", "incomplete_expired"].includes(status);
}
