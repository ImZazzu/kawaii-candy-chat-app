import type Stripe from "stripe";
import { z } from "zod";
import { getDefaultPlanSlug, listActivePlans } from "@/lib/subscriptions/plans";
import { ensurePlanStripePrice, isValidStripePriceId } from "./stripe-catalog";
import { getStripe } from "./stripe";
import { getInvoiceSubscriptionId, getSubscriptionPeriodEnd } from "./stripe-helpers";
import * as repo from "./repository";

const planSlugSchema = z.object({
  planSlug: z.string().min(1),
});

const paymentMethodSchema = z.object({
  paymentMethodId: z.string().min(1),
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
      purchasable:
        plan.isActive &&
        Boolean(plan.priceCents && plan.priceCents > 0 && plan.billingInterval),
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
  if (
    user.billingSubscription &&
    ["active", "trialing", "past_due"].includes(user.billingSubscription.status)
  ) {
    throw new Error("You already have an active subscription. Cancel it before upgrading.");
  }

  return { user, targetPlan };
}

function getConfirmationSecret(
  subscription: Stripe.Subscription
): string | null {
  const invoice = subscription.latest_invoice;
  if (!invoice || typeof invoice === "string") return null;

  const secret = invoice.confirmation_secret?.client_secret;
  if (secret) return secret;

  const paymentIntent = (
    invoice as Stripe.Invoice & {
      payment_intent?: string | Stripe.PaymentIntent | null;
    }
  ).payment_intent;
  if (paymentIntent && typeof paymentIntent !== "string") {
    return paymentIntent.client_secret ?? null;
  }

  return null;
}

export async function createSubscriptionIntent(userId: string, raw: unknown) {
  const { planSlug } = planSlugSchema.parse(raw);
  const { targetPlan } = await validateUpgradeTarget(userId, planSlug);
  const syncedPlan = await ensurePlanStripePrice(targetPlan);

  if (!isValidStripePriceId(syncedPlan.stripePriceId)) {
    throw new Error("This plan is not available for purchase yet");
  }

  const stripe = getStripe();
  const customerId = await getOrCreateStripeCustomer(userId);

  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: syncedPlan.stripePriceId }],
    payment_behavior: "default_incomplete",
    payment_settings: { save_default_payment_method: "on_subscription" },
    metadata: { userId, planSlug },
    expand: ["latest_invoice.confirmation_secret", "latest_invoice.payment_intent"],
  });

  const clientSecret = getConfirmationSecret(subscription);
  if (!clientSecret) {
    throw new Error("Failed to create payment confirmation");
  }

  return { clientSecret, subscriptionId: subscription.id };
}

export async function cancelSubscription(userId: string) {
  const user = await repo.getUserWithBilling(userId);
  const subscriptionId = user.billingSubscription?.stripeSubscriptionId;
  if (!subscriptionId) {
    throw new Error("No active subscription found");
  }

  const stripe = getStripe();
  await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  });

  return { canceled: true };
}

export async function createPaymentMethodSetup(userId: string) {
  const customerId = await getOrCreateStripeCustomer(userId);
  const stripe = getStripe();

  const setupIntent = await stripe.setupIntents.create({
    customer: customerId,
    payment_method_types: ["card"],
    usage: "off_session",
  });

  if (!setupIntent.client_secret) {
    throw new Error("Failed to create setup intent");
  }

  return { clientSecret: setupIntent.client_secret };
}

export async function setDefaultPaymentMethod(userId: string, raw: unknown) {
  const { paymentMethodId } = paymentMethodSchema.parse(raw);
  const user = await repo.getUserWithBilling(userId);
  if (!user.stripeCustomerId) {
    throw new Error("No billing account found");
  }

  const stripe = getStripe();
  await stripe.paymentMethods.attach(paymentMethodId, {
    customer: user.stripeCustomerId,
  });

  await stripe.customers.update(user.stripeCustomerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
  });

  const subscriptionId = user.billingSubscription?.stripeSubscriptionId;
  if (subscriptionId) {
    await stripe.subscriptions.update(subscriptionId, {
      default_payment_method: paymentMethodId,
    });
  }

  return { success: true };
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
    default:
      break;
  }
}
