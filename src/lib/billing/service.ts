import type Stripe from "stripe";
import { z } from "zod";
import { getDefaultPlanSlug, listActivePlans } from "@/lib/subscriptions/plans";
import { getAppUrl, getStripe } from "./stripe";
import { getInvoiceSubscriptionId, getSubscriptionPeriodEnd } from "./stripe-helpers";
import * as repo from "./repository";

const checkoutSchema = z.object({
  planSlug: z.string().min(1),
});

export async function getBillingOverview(userId: string) {
  const [user, plans] = await Promise.all([
    repo.getUserWithBilling(userId),
    listActivePlans(),
  ]);

  const currentPlan = plans.find((p) => p.slug === user.subscriptionTier) ?? plans[0];
  const highestLevel = Math.max(...plans.map((p) => p.level), 0);

  return {
    currentPlan: {
      slug: currentPlan?.slug ?? user.subscriptionTier,
      name: currentPlan?.name ?? user.subscriptionTier,
      level: currentPlan?.level ?? 0,
    },
    subscription: user.billingSubscription
      ? {
          status: user.billingSubscription.status,
          planSlug: user.billingSubscription.planSlug,
          currentPeriodEnd: user.billingSubscription.currentPeriodEnd,
          cancelAtPeriodEnd: user.billingSubscription.cancelAtPeriodEnd,
        }
      : null,
    canUpgrade: (currentPlan?.level ?? 0) < highestLevel,
    plans: plans.map((plan) => ({
      slug: plan.slug,
      name: plan.name,
      description: plan.description,
      level: plan.level,
      priceCents: plan.priceCents,
      billingInterval: plan.billingInterval,
      maxContextMessages: plan.maxContextMessages,
      isCurrent: plan.slug === user.subscriptionTier,
      purchasable: Boolean(plan.stripePriceId) && plan.isActive,
    })),
  };
}

export async function getOrCreateStripeCustomer(userId: string): Promise<string> {
  const user = await repo.getUserWithBilling(userId);
  if (user.stripeCustomerId) return user.stripeCustomerId;

  const stripe = getStripe();
  const customer = await stripe.customers.create({
    email: user.email,
    name: user.name ?? undefined,
    metadata: { userId },
  });

  await repo.setStripeCustomerId(userId, customer.id);
  return customer.id;
}

export async function createCheckoutSession(userId: string, raw: unknown) {
  const { planSlug } = checkoutSchema.parse(raw);
  const [user, plans] = await Promise.all([
    repo.getUserWithBilling(userId),
    listActivePlans(),
  ]);

  const targetPlan = plans.find((p) => p.slug === planSlug);
  if (!targetPlan || !targetPlan.isActive) {
    throw new Error("Invalid subscription plan");
  }
  if (!targetPlan.stripePriceId) {
    throw new Error("This plan is not available for purchase yet");
  }

  const currentPlan = plans.find((p) => p.slug === user.subscriptionTier);
  if (targetPlan.slug === user.subscriptionTier) {
    throw new Error("You are already on this plan");
  }
  if (currentPlan && targetPlan.level <= currentPlan.level) {
    throw new Error("Use Manage Subscription to change or cancel your plan");
  }
  if (
    user.billingSubscription &&
    ["active", "trialing", "past_due"].includes(user.billingSubscription.status)
  ) {
    throw new Error("You already have an active subscription. Use Manage Subscription.");
  }

  const stripe = getStripe();
  const customerId = await getOrCreateStripeCustomer(userId);
  const appUrl = getAppUrl();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: targetPlan.stripePriceId, quantity: 1 }],
    success_url: `${appUrl}/settings/billing?success=1`,
    cancel_url: `${appUrl}/settings/billing?canceled=1`,
    metadata: { userId, planSlug },
    subscription_data: {
      metadata: { userId, planSlug },
    },
  });

  if (!session.url) {
    throw new Error("Failed to create checkout session");
  }

  return { url: session.url };
}

export async function createPortalSession(userId: string) {
  const user = await repo.getUserWithBilling(userId);
  if (!user.stripeCustomerId) {
    throw new Error("No billing account found");
  }

  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${getAppUrl()}/settings/billing`,
  });

  return { url: session.url };
}

async function resolvePlanSlugFromSubscription(
  subscription: Stripe.Subscription
): Promise<string> {
  const priceId = subscription.items.data[0]?.price?.id;
  if (priceId) {
    const plan = await repo.getPlanByStripePriceId(priceId);
    if (plan) return plan.slug;
  }
  return subscription.metadata.planSlug ?? (await getDefaultPlanSlug());
}

async function syncSubscription(subscription: Stripe.Subscription, userId?: string) {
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

  const planSlug = await resolvePlanSlugFromSubscription(subscription);
  const isActive = ["active", "trialing"].includes(subscription.status);
  const defaultSlug = await getDefaultPlanSlug();

  await repo.upsertBillingSubscription({
    userId: resolvedUserId,
    planSlug,
    stripeSubscriptionId: subscription.id,
    status: subscription.status,
    currentPeriodEnd: getSubscriptionPeriodEnd(subscription),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  });

  await repo.updateUserSubscriptionTier(
    resolvedUserId,
    isActive ? planSlug : defaultSlug
  );
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const subscriptionId =
    typeof session.subscription === "string" ? session.subscription : session.subscription?.id;

  if (!userId || !subscriptionId) return;

  const stripe = getStripe();
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  await syncSubscription(subscription, userId);
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  await syncSubscription(subscription);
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
    currentPeriodEnd: getSubscriptionPeriodEnd(subscription),
    cancelAtPeriodEnd: false,
  });
  await repo.updateUserSubscriptionTier(billing.userId, defaultSlug);
}

async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const subscriptionId = getInvoiceSubscriptionId(invoice);
  if (!subscriptionId) return;

  const billing = await repo.getBillingSubscriptionByStripeId(subscriptionId);
  if (!billing) return;

  await repo.upsertBillingSubscription({
    userId: billing.userId,
    planSlug: billing.planSlug,
    stripeSubscriptionId: subscriptionId,
    status: "past_due",
    currentPeriodEnd: billing.currentPeriodEnd,
    cancelAtPeriodEnd: billing.cancelAtPeriodEnd,
  });
}

export async function handleWebhookEvent(event: Stripe.Event) {
  const shouldProcess = await repo.markEventProcessed(event.id, event.type);
  if (!shouldProcess) return;

  switch (event.type) {
    case "checkout.session.completed":
      await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
      break;
    case "customer.subscription.updated":
      await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
      break;
    case "customer.subscription.deleted":
      await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
      break;
    case "invoice.payment_failed":
      await handlePaymentFailed(event.data.object as Stripe.Invoice);
      break;
    default:
      break;
  }
}
