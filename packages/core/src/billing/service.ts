import type Stripe from "stripe";
import { z } from "zod";
import { grantCredits } from "../credits/credit-service";
import { CREDIT_TRANSACTION_TYPES } from "../credits/constants";
import { getDefaultPlanSlug, listActivePlans } from "../subscriptions/plans";
import { getStripe } from "./stripe";
import {
  createCreditTopUpCheckoutSession,
  createSubscriptionCheckoutSession,
} from "./checkout-sessions";
import { fulfillCreditTopUp } from "./credit-top-up";
import { fulfillSubscriptionFromSession } from "./subscription-checkout";
import { syncSubscription } from "./subscription-sync";
import { setDefaultPaymentMethodFromSetup } from "./payment-method";
import { getOrCreateStripeCustomer } from "./stripe-customer";
import {
  deriveSubscriptionDisplayStatus,
} from "./billing-account-status";
import {
  ACTIVE_SUBSCRIPTION_STATUSES,
  clearSubscriptionScheduleForUser,
  hasActivePaidMembership,
  hasActiveStripeSubscription,
} from "./plan-change";
import {
  downgradeAfterPaymentFailure,
} from "./subscription-lifecycle";
import { getInvoiceSubscriptionId, getSubscriptionPeriodEnd } from "./stripe-helpers";
import {
  backfillAdminMembershipIfNeeded,
  isAdminManagedSubscription,
} from "../admin/users/membership";
import * as repo from "./repository";

const planSlugSchema = z.object({
  planSlug: z.string().min(1),
});

const creditPurchaseSchema = z.object({
  packSlug: z.string().min(1),
});

export type SubscriptionDisplayStatus = import("./billing-account-status").SubscriptionDisplayStatus;

export type BillingAccount = {
  currentPlan: { slug: string; name: string; level: number };
  subscription: {
    status: string;
    planSlug: string;
    currentPeriodEnd: Date | null;
    cancelAtPeriodEnd: boolean;
    source: string;
    isAdminGrant: boolean;
    pendingPlanSlug: string | null;
    pendingPlanName: string | null;
  } | null;
  isPaidPlan: boolean;
  canCancel: boolean;
  canResume: boolean;
  canCancelScheduledChange: boolean;
  subscriptionStatus: SubscriptionDisplayStatus;
  hasActiveStripeSubscription: boolean;
  canUpdatePaymentMethod: boolean;
  showPaymentFailedBanner: boolean;
};

export async function getBillingOverview(userId: string) {
  const [user, plans, topUpPacks] = await Promise.all([
    repo.getUserWithBilling(userId),
    listActivePlans(),
    repo.listActiveCreditPacks(),
  ]);

  const currentPlan = plans.find((p) => p.slug === user.subscriptionTier) ?? plans[0];
  const highestLevel = Math.max(...plans.map((p) => p.level), 0);
  const billing = user.billingSubscription;
  const hasActiveStripeSub = Boolean(billing && hasActiveStripeSubscription(billing));
  const isPaidMember = hasActivePaidMembership(billing, currentPlan?.level ?? 0);

  return {
    currentPlan: {
      slug: currentPlan?.slug ?? user.subscriptionTier,
      name: currentPlan?.name ?? user.subscriptionTier,
      level: currentPlan?.level ?? 0,
    },
    credits: user.credits,
    subscription: billing
      ? {
          status: billing.status,
          planSlug: billing.planSlug,
          currentPeriodEnd: billing.currentPeriodEnd,
          cancelAtPeriodEnd: billing.cancelAtPeriodEnd,
          pendingPlanSlug: billing.pendingPlanSlug,
        }
      : null,
    hasActiveStripeSubscription: hasActiveStripeSub,
    isPaidMember,
    showPaymentFailedBanner: Boolean(billing?.paymentFailedAt),
    canUpgrade: (currentPlan?.level ?? 0) < highestLevel,
    plans: plans.map((plan) => ({
      slug: plan.slug,
      name: plan.name,
      description: plan.description,
      level: plan.level,
      priceCents: plan.priceCents,
      billingInterval: plan.billingInterval,
      maxContextTokens: plan.maxContextTokens,
      memoryBudgetTokens: plan.memoryBudgetTokens,
      memoryDepthName: plan.memoryDepthName,
      memoryDepthDescription: plan.memoryDepthDescription,
      maxMessagesPerDay: plan.maxMessagesPerDay,
      featureBullets: plan.featureBullets ?? [],
      creditsIncluded: plan.creditsIncluded,
      isCurrent: plan.slug === user.subscriptionTier,
      purchasable:
        plan.isActive &&
        Boolean(plan.priceCents && plan.priceCents > 0 && plan.billingInterval),
    })),
    topUpPacks: topUpPacks.map((pack) => ({
      slug: pack.slug,
      name: pack.name,
      description: pack.description,
      credits: pack.credits,
      priceCents: pack.priceCents,
    })),
  };
}

async function validateUpgradeTarget(userId: string, planSlug: string) {
  const [user, plans] = await Promise.all([
    repo.getUserWithBilling(userId),
    listActivePlans(),
  ]);

  const targetPlan = plans.find((p) => p.slug === planSlug);
  if (!targetPlan || !targetPlan.isActive) {
    throw new Error("Invalid subscription plan");
  }
  if (!targetPlan.priceCents || targetPlan.priceCents <= 0 || !targetPlan.billingInterval) {
    throw new Error("This plan is not available for purchase yet");
  }

  const currentPlan = plans.find((p) => p.slug === user.subscriptionTier);
  if (targetPlan.slug === user.subscriptionTier) {
    throw new Error("You are already on this plan");
  }
  if (currentPlan && targetPlan.level <= currentPlan.level) {
    throw new Error("Use billing settings to change or cancel your plan");
  }

  const billing = user.billingSubscription;
  if (
    billing &&
    ACTIVE_SUBSCRIPTION_STATUSES.includes(billing.status) &&
    (billing.source === "stripe" || isAdminManagedSubscription(billing.stripeSubscriptionId))
  ) {
    throw new Error("You already have an active subscription. Use change plan instead.");
  }

  return { user, targetPlan };
}

export async function createSubscriptionCheckout(userId: string, raw: unknown) {
  const { planSlug } = planSlugSchema.parse(raw);
  const { targetPlan } = await validateUpgradeTarget(userId, planSlug);
  const customerId = await getOrCreateStripeCustomer(userId);

  return createSubscriptionCheckoutSession({
    userId,
    customerId,
    plan: targetPlan,
  });
}

/** @deprecated Use createSubscriptionCheckout */
export const createSubscriptionIntent = createSubscriptionCheckout;

export async function cancelSubscription(userId: string) {
  const user = await repo.getUserWithBilling(userId);
  const billing = user.billingSubscription;
  const subscriptionId = billing?.stripeSubscriptionId;
  if (!subscriptionId || !billing) {
    throw new Error("No active subscription found");
  }
  if (!ACTIVE_SUBSCRIPTION_STATUSES.includes(billing.status)) {
    throw new Error("No active subscription found");
  }
  if (billing.cancelAtPeriodEnd) {
    throw new Error("Subscription is already scheduled to cancel");
  }

  if (isAdminManagedSubscription(billing.stripeSubscriptionId) || billing.source === "admin") {
    await repo.upsertBillingSubscription({
      userId,
      planSlug: billing.planSlug,
      stripeSubscriptionId: billing.stripeSubscriptionId,
      status: billing.status,
      source: "admin",
      currentPeriodEnd: billing.currentPeriodEnd,
      cancelAtPeriodEnd: true,
      pendingPlanSlug: null,
      stripeScheduleId: null,
    });
    return { canceled: true };
  }

  await clearSubscriptionScheduleForUser(userId);

  const stripe = getStripe();
  const updated = await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  });

  await repo.upsertBillingSubscription({
    userId,
    planSlug: billing.planSlug,
    stripeSubscriptionId: subscriptionId,
    status: billing.status,
    source: "stripe",
    currentPeriodEnd: getSubscriptionPeriodEnd(updated) ?? billing.currentPeriodEnd,
    cancelAtPeriodEnd: true,
    pendingPlanSlug: null,
    stripeScheduleId: null,
  });

  return { canceled: true };
}

async function expireMembershipIfNeeded(userId: string) {
  const user = await repo.getUserWithBilling(userId);
  const billing = user.billingSubscription;
  if (!billing || !ACTIVE_SUBSCRIPTION_STATUSES.includes(billing.status)) return;
  if (!billing.currentPeriodEnd || billing.currentPeriodEnd > new Date()) return;

  const defaultSlug = await getDefaultPlanSlug();
  await repo.upsertBillingSubscription({
    userId,
    planSlug: defaultSlug,
    stripeSubscriptionId: billing.stripeSubscriptionId,
    status: "canceled",
    source: billing.source,
    currentPeriodEnd: billing.currentPeriodEnd,
    cancelAtPeriodEnd: false,
    pendingPlanSlug: null,
    stripeScheduleId: null,
  });
  await repo.updateUserSubscriptionTier(userId, defaultSlug);
}

async function applyPendingDowngradeIfNeeded(userId: string) {
  const user = await repo.getUserWithBilling(userId);
  const billing = user.billingSubscription;
  if (!billing?.pendingPlanSlug) return;
  if (!billing.currentPeriodEnd || billing.currentPeriodEnd > new Date()) return;
  if (billing.source !== "stripe") return;

  await repo.updateUserSubscriptionTier(userId, billing.pendingPlanSlug);
  await repo.upsertBillingSubscription({
    userId,
    planSlug: billing.pendingPlanSlug,
    stripeSubscriptionId: billing.stripeSubscriptionId,
    status: billing.status,
    source: billing.source,
    currentPeriodEnd: billing.currentPeriodEnd,
    cancelAtPeriodEnd: billing.cancelAtPeriodEnd,
    pendingPlanSlug: null,
    stripeScheduleId: null,
  });
}

export async function getBillingAccount(userId: string): Promise<BillingAccount> {
  await backfillAdminMembershipIfNeeded(userId);
  await applyPendingDowngradeIfNeeded(userId);
  await expireMembershipIfNeeded(userId);

  const [overview, user, plans] = await Promise.all([
    getBillingOverview(userId),
    repo.getUserWithBilling(userId),
    listActivePlans(),
  ]);

  const subscription = user.billingSubscription;
  const isPaidPlan = overview.currentPlan.level > 0;
  const isAdminGrant = Boolean(
    subscription &&
      (subscription.source === "admin" ||
        isAdminManagedSubscription(subscription.stripeSubscriptionId))
  );
  const hasActiveStripeSub = Boolean(subscription && hasActiveStripeSubscription(subscription));

  const canCancel = Boolean(
    subscription &&
      ACTIVE_SUBSCRIPTION_STATUSES.includes(subscription.status) &&
      !subscription.cancelAtPeriodEnd &&
      !subscription.pendingPlanSlug &&
      isPaidPlan
  );

  const canResume = Boolean(
    subscription &&
      subscription.cancelAtPeriodEnd &&
      ACTIVE_SUBSCRIPTION_STATUSES.includes(subscription.status) &&
      (hasActiveStripeSub || isAdminGrant)
  );

  const canCancelScheduledChange = Boolean(
    subscription && hasActiveStripeSub && subscription.pendingPlanSlug
  );

  const pendingPlanName = subscription?.pendingPlanSlug
    ? (plans.find((p) => p.slug === subscription.pendingPlanSlug)?.name ??
      subscription.pendingPlanSlug)
    : null;

  const subscriptionStatus = deriveSubscriptionDisplayStatus({
    isAdminGrant,
    cancelAtPeriodEnd: subscription?.cancelAtPeriodEnd ?? false,
    pendingPlanSlug: subscription?.pendingPlanSlug ?? null,
  });

  return {
    currentPlan: overview.currentPlan,
    subscription: subscription
      ? {
          status: subscription.status,
          planSlug: subscription.planSlug,
          currentPeriodEnd: subscription.currentPeriodEnd,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
          source: subscription.source,
          isAdminGrant,
          pendingPlanSlug: subscription.pendingPlanSlug,
          pendingPlanName,
        }
      : null,
    isPaidPlan,
    canCancel,
    canResume,
    canCancelScheduledChange,
    subscriptionStatus,
    hasActiveStripeSubscription: hasActiveStripeSub,
    canUpdatePaymentMethod: true,
    showPaymentFailedBanner: Boolean(subscription?.paymentFailedAt),
  };
}

export async function listActiveTopUpPacks() {
  return repo.listActiveCreditPacks();
}

export async function createCreditTopUpCheckout(userId: string, raw: unknown) {
  const { packSlug } = creditPurchaseSchema.parse(raw);
  const pack = await repo.getCreditPackBySlug(packSlug);
  if (!pack || !pack.isActive) throw new Error("Invalid credit pack");
  if (pack.priceCents <= 0 || pack.credits <= 0) {
    throw new Error("Credit pack is not purchasable");
  }

  const customerId = await getOrCreateStripeCustomer(userId);
  return createCreditTopUpCheckoutSession({ userId, customerId, pack });
}

/** @deprecated Use createCreditTopUpCheckout */
export const createCreditTopUpIntent = createCreditTopUpCheckout;

function getInvoicePriceId(invoice: Stripe.Invoice): string | null {
  for (const line of invoice.lines.data) {
    const price = line.pricing?.price_details?.price;
    if (typeof price === "string") return price;
    if (price?.id) return price.id;
  }
  return null;
}

async function handleInvoicePaid(invoice: Stripe.Invoice) {
  const subscriptionId = getInvoiceSubscriptionId(invoice);
  if (!subscriptionId) return;

  const priceId = getInvoicePriceId(invoice);
  if (!priceId) return;

  const plan = await repo.getPlanByStripePriceId(priceId);
  if (!plan || plan.creditsIncluded <= 0) return;

  const billing = await repo.getBillingSubscriptionByStripeId(subscriptionId);
  const customerId =
    typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  const user =
    billing?.user ??
    (customerId ? await repo.getUserByStripeCustomerId(customerId) : null);
  if (!user) return;

  await grantCredits(
    user.id,
    plan.creditsIncluded,
    CREDIT_TRANSACTION_TYPES.planGrant,
    invoice.id,
    `Plan credits: ${plan.name}`
  );
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  if (paymentIntent.metadata.type !== "credit_top_up") return;

  await fulfillCreditTopUp({
    userId: paymentIntent.metadata.userId ?? "",
    packSlug: paymentIntent.metadata.packSlug ?? "",
    credits: Number.parseInt(paymentIntent.metadata.credits ?? "", 10),
    referenceId: paymentIntent.id,
  });
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const sessionType = session.metadata?.type;

  if (sessionType === "credit_top_up") {
    if (session.payment_status !== "paid") return;
    await fulfillCreditTopUp({
      userId: session.metadata?.userId ?? "",
      packSlug: session.metadata?.packSlug ?? "",
      credits: Number.parseInt(session.metadata?.credits ?? "", 10),
      referenceId: session.id,
    });
    return;
  }

  if (sessionType === "subscription_signup") {
    const userId = session.metadata?.userId;
    if (!userId) return;
    await fulfillSubscriptionFromSession(userId, session.id);
    return;
  }

  if (sessionType === "payment_method_setup") {
    const setupIntentId =
      typeof session.setup_intent === "string"
        ? session.setup_intent
        : session.setup_intent?.id;
    const userId = session.metadata?.userId;
    if (!setupIntentId || !userId) return;
    await setDefaultPaymentMethodFromSetup(userId, setupIntentId);
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const billing = await repo.getBillingSubscriptionByStripeId(subscription.id);
  if (!billing) return;

  const defaultSlug = await getDefaultPlanSlug();
  await repo.upsertBillingSubscription({
    userId: billing.userId,
    planSlug: defaultSlug,
    stripeSubscriptionId: subscription.id,
    status: "canceled",
    source: billing.source,
    currentPeriodEnd: getSubscriptionPeriodEnd(subscription),
    cancelAtPeriodEnd: false,
    pendingPlanSlug: null,
    stripeScheduleId: null,
  });
  await repo.updateUserSubscriptionTier(billing.userId, defaultSlug);
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const subscriptionId = getInvoiceSubscriptionId(invoice);
  if (!subscriptionId) return;

  const billing = await repo.getBillingSubscriptionByStripeId(subscriptionId);
  if (!billing) return;

  await downgradeAfterPaymentFailure(billing);
}

async function processWebhookEvent(event: Stripe.Event) {
  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
      await syncSubscription(event.data.object as Stripe.Subscription);
      break;
    case "customer.subscription.deleted":
      await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
      break;
    case "invoice.payment_failed":
      await handlePaymentFailed(event.data.object as Stripe.Invoice);
      break;
    case "invoice.paid":
      await handleInvoicePaid(event.data.object as Stripe.Invoice);
      break;
    case "payment_intent.succeeded":
      await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
      break;
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
      break;
    default:
      break;
  }
}

export async function handleWebhookEvent(event: Stripe.Event) {
  if (await repo.isEventProcessed(event.id)) return;

  try {
    await processWebhookEvent(event);
    await repo.recordEventProcessed(event.id, event.type);
  } catch (err) {
    console.error(`[billing] Webhook handler failed for ${event.type} (${event.id})`, err);
    throw err;
  }
}
