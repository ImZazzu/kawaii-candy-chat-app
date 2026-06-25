import type Stripe from "stripe";
import { z } from "zod";
import {
  backfillAdminMembershipIfNeeded,
  isAdminManagedSubscription,
} from "@/lib/admin/users/membership";
import { getDefaultPlanSlug, listActivePlans } from "@/lib/subscriptions/plans";
import { ensurePlanStripePrice, isValidStripePriceId } from "./stripe-catalog";
import { getStripe } from "./stripe";
import {
  getConfirmationSecret,
  getSubscriptionPeriodEnd,
} from "./stripe-helpers";
import * as repo from "./repository";

const ACTIVE_SUBSCRIPTION_STATUSES = ["active", "trialing"];

const planSlugSchema = z.object({
  planSlug: z.string().min(1),
});

export type PlanChangeDirection = "upgrade" | "downgrade";

export type PlanChangeResult =
  | { upgraded: true; requiresPaymentConfirmation?: false }
  | { upgraded: true; requiresPaymentConfirmation: true; clientSecret: string }
  | { scheduled: true; effectiveDate: Date };

function isStripeManagedSubscription(
  billing: NonNullable<Awaited<ReturnType<typeof repo.getUserWithBilling>>["billingSubscription"]>
): boolean {
  if (isAdminManagedSubscription(billing.stripeSubscriptionId)) return false;
  return billing.source === "stripe" || billing.stripeSubscriptionId.startsWith("sub_");
}

function hasActiveStripeSubscription(
  billing: NonNullable<Awaited<ReturnType<typeof repo.getUserWithBilling>>["billingSubscription"]>
): boolean {
  return (
    isStripeManagedSubscription(billing) &&
    ACTIVE_SUBSCRIPTION_STATUSES.includes(billing.status)
  );
}

function hasActivePaidMembership(
  billing: NonNullable<Awaited<ReturnType<typeof repo.getUserWithBilling>>["billingSubscription"]> | null,
  currentPlanLevel: number
): boolean {
  return Boolean(
    billing &&
      ACTIVE_SUBSCRIPTION_STATUSES.includes(billing.status) &&
      currentPlanLevel > 0
  );
}

export async function validatePlanChange(userId: string, planSlug: string) {
  const [user, plans] = await Promise.all([
    repo.getUserWithBilling(userId),
    listActivePlans(),
  ]);

  const targetPlan = plans.find((p) => p.slug === planSlug);
  if (!targetPlan || !targetPlan.isActive) {
    throw new Error("Invalid subscription plan");
  }

  const defaultSlug = await getDefaultPlanSlug();
  if (targetPlan.slug === defaultSlug || targetPlan.level === 0) {
    throw new Error("Use billing settings to cancel your subscription");
  }

  if (!targetPlan.priceCents || targetPlan.priceCents <= 0 || !targetPlan.billingInterval) {
    throw new Error("This plan is not available for purchase yet");
  }

  const billing = user.billingSubscription;
  if (!billing || !hasActiveStripeSubscription(billing)) {
    throw new Error("No active Stripe subscription found");
  }

  if (targetPlan.slug === billing.planSlug && !billing.pendingPlanSlug) {
    throw new Error("You are already on this plan");
  }

  const currentPlan =
    plans.find((p) => p.slug === user.subscriptionTier) ??
    plans.find((p) => p.slug === billing.planSlug);
  if (!currentPlan) {
    throw new Error("Current plan not found");
  }

  if (targetPlan.level === currentPlan.level) {
    throw new Error("You are already on this plan tier");
  }

  const direction: PlanChangeDirection =
    targetPlan.level > currentPlan.level ? "upgrade" : "downgrade";

  return { user, billing, targetPlan, currentPlan, direction, plans };
}

async function releaseSubscriptionSchedule(
  stripe: Stripe,
  scheduleId: string | null | undefined
): Promise<void> {
  if (!scheduleId) return;

  try {
    await stripe.subscriptionSchedules.release(scheduleId);
  } catch {
    try {
      await stripe.subscriptionSchedules.cancel(scheduleId);
    } catch {
      // Schedule may already be released or canceled.
    }
  }
}

async function scheduleDowngradeAtPeriodEnd(
  stripe: Stripe,
  subscriptionId: string,
  targetPriceId: string,
  existingScheduleId: string | null
): Promise<{ scheduleId: string; effectiveDate: Date }> {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ["items.data.price"],
  });

  if (subscription.cancel_at_period_end) {
    await stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: false });
  }

  const item = subscription.items.data[0];
  if (!item?.price) {
    throw new Error("Subscription has no billable item");
  }

  const currentPriceId = typeof item.price === "string" ? item.price : item.price.id;
  const periodEndUnix = item.current_period_end;
  const effectiveDate = new Date(periodEndUnix * 1000);

  let scheduleId = existingScheduleId;
  if (!scheduleId) {
    const created = await stripe.subscriptionSchedules.create({
      from_subscription: subscriptionId,
    });
    scheduleId = created.id;
  }

  const schedule = await stripe.subscriptionSchedules.retrieve(scheduleId);
  const phaseStart = schedule.phases[0]?.start_date ?? schedule.current_phase?.start_date;
  if (!phaseStart) {
    throw new Error("Could not read subscription schedule phase");
  }

  await stripe.subscriptionSchedules.update(scheduleId, {
    end_behavior: "release",
    phases: [
      {
        items: [{ price: currentPriceId, quantity: 1 }],
        start_date: phaseStart,
        end_date: periodEndUnix,
      },
      {
        items: [{ price: targetPriceId, quantity: 1 }],
        start_date: periodEndUnix,
      },
    ],
  });

  return { scheduleId, effectiveDate };
}

export async function changeSubscriptionPlan(
  userId: string,
  raw: unknown
): Promise<PlanChangeResult> {
  const { planSlug } = planSlugSchema.parse(raw);
  const { billing, targetPlan, direction } = await validatePlanChange(userId, planSlug);
  const syncedTarget = await ensurePlanStripePrice(targetPlan);

  if (!isValidStripePriceId(syncedTarget.stripePriceId)) {
    throw new Error("This plan is not available for purchase yet");
  }

  const stripe = getStripe();
  const subscriptionId = billing.stripeSubscriptionId;

  if (direction === "upgrade") {
    await releaseSubscriptionSchedule(stripe, billing.stripeScheduleId);

    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const itemId = subscription.items.data[0]?.id;
    if (!itemId) {
      throw new Error("Subscription has no billable item");
    }

    if (subscription.cancel_at_period_end) {
      await stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: false });
    }

    const updated = await stripe.subscriptions.update(subscriptionId, {
      items: [{ id: itemId, price: syncedTarget.stripePriceId! }],
      proration_behavior: "always_invoice",
      payment_behavior: "pending_if_incomplete",
      expand: ["latest_invoice.confirmation_secret", "latest_invoice.payment_intent"],
    });

    const periodEnd = getSubscriptionPeriodEnd(updated) ?? billing.currentPeriodEnd;
    const isActive = ["active", "trialing"].includes(updated.status);

    await repo.upsertBillingSubscription({
      userId,
      planSlug: billing.planSlug,
      stripeSubscriptionId: subscriptionId,
      status: updated.status,
      source: "stripe",
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: false,
      pendingPlanSlug: null,
      stripeScheduleId: null,
    });

    if (isActive) {
      await repo.updateUserSubscriptionTier(userId, targetPlan.slug);
      await repo.upsertBillingSubscription({
        userId,
        planSlug: targetPlan.slug,
        stripeSubscriptionId: subscriptionId,
        status: updated.status,
        source: "stripe",
        currentPeriodEnd: periodEnd,
        cancelAtPeriodEnd: false,
        pendingPlanSlug: null,
        stripeScheduleId: null,
      });
    }

    const clientSecret = getConfirmationSecret(updated);
    if (clientSecret && updated.status === "incomplete") {
      return { upgraded: true, requiresPaymentConfirmation: true, clientSecret };
    }

    return { upgraded: true };
  }

  const { scheduleId, effectiveDate } = await scheduleDowngradeAtPeriodEnd(
    stripe,
    subscriptionId,
    syncedTarget.stripePriceId!,
    billing.stripeScheduleId
  );

  await repo.upsertBillingSubscription({
    userId,
    planSlug: billing.planSlug,
    stripeSubscriptionId: subscriptionId,
    status: billing.status,
    source: "stripe",
    currentPeriodEnd: billing.currentPeriodEnd,
    cancelAtPeriodEnd: false,
    pendingPlanSlug: targetPlan.slug,
    stripeScheduleId: scheduleId,
  });

  return { scheduled: true, effectiveDate };
}

export async function resumeSubscription(userId: string) {
  const user = await repo.getUserWithBilling(userId);
  const billing = user.billingSubscription;
  if (!billing || !ACTIVE_SUBSCRIPTION_STATUSES.includes(billing.status)) {
    throw new Error("No active subscription found");
  }
  if (!billing.cancelAtPeriodEnd) {
    throw new Error("Subscription is not scheduled to cancel");
  }

  const isAdminGrant =
    billing.source === "admin" || isAdminManagedSubscription(billing.stripeSubscriptionId);

  if (isAdminGrant) {
    await repo.upsertBillingSubscription({
      userId,
      planSlug: billing.planSlug,
      stripeSubscriptionId: billing.stripeSubscriptionId,
      status: billing.status,
      source: "admin",
      currentPeriodEnd: billing.currentPeriodEnd,
      cancelAtPeriodEnd: false,
      pendingPlanSlug: billing.pendingPlanSlug,
      stripeScheduleId: billing.stripeScheduleId,
    });
    return { resumed: true };
  }

  if (!hasActiveStripeSubscription(billing)) {
    throw new Error("No active Stripe subscription found");
  }

  const stripe = getStripe();
  const updated = await stripe.subscriptions.update(billing.stripeSubscriptionId, {
    cancel_at_period_end: false,
  });

  await repo.upsertBillingSubscription({
    userId,
    planSlug: billing.planSlug,
    stripeSubscriptionId: billing.stripeSubscriptionId,
    status: billing.status,
    source: "stripe",
    currentPeriodEnd: getSubscriptionPeriodEnd(updated) ?? billing.currentPeriodEnd,
    cancelAtPeriodEnd: false,
    pendingPlanSlug: billing.pendingPlanSlug,
    stripeScheduleId: billing.stripeScheduleId,
  });

  return { resumed: true };
}

export async function cancelScheduledPlanChange(userId: string) {
  const user = await repo.getUserWithBilling(userId);
  const billing = user.billingSubscription;
  if (!billing || !hasActiveStripeSubscription(billing)) {
    throw new Error("No active Stripe subscription found");
  }
  if (!billing.pendingPlanSlug) {
    throw new Error("No scheduled plan change found");
  }

  const stripe = getStripe();
  await releaseSubscriptionSchedule(stripe, billing.stripeScheduleId);

  await repo.upsertBillingSubscription({
    userId,
    planSlug: billing.planSlug,
    stripeSubscriptionId: billing.stripeSubscriptionId,
    status: billing.status,
    source: "stripe",
    currentPeriodEnd: billing.currentPeriodEnd,
    cancelAtPeriodEnd: billing.cancelAtPeriodEnd,
    pendingPlanSlug: null,
    stripeScheduleId: null,
  });

  return { canceled: true };
}

export async function clearSubscriptionScheduleForUser(userId: string): Promise<void> {
  const user = await repo.getUserWithBilling(userId);
  const billing = user.billingSubscription;
  if (!billing?.stripeScheduleId || billing.source !== "stripe") return;

  const stripe = getStripe();
  await releaseSubscriptionSchedule(stripe, billing.stripeScheduleId);
}

export {
  releaseSubscriptionSchedule,
  hasActiveStripeSubscription,
  hasActivePaidMembership,
  isStripeManagedSubscription,
  ACTIVE_SUBSCRIPTION_STATUSES,
};
