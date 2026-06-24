import type Stripe from "stripe";
import { z } from "zod";
import { grantCredits } from "@/lib/credits/credit-service";
import { CREDIT_TRANSACTION_TYPES } from "@/lib/credits/constants";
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

const creditPurchaseSchema = z.object({
  packSlug: z.string().min(1),
});

const billingAddressSchema = z.object({
  line1: z.string().trim().min(1).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().min(1).max(20),
  country: z.string().trim().length(2).toUpperCase(),
});

export type BillingAddress = z.infer<typeof billingAddressSchema>;

export type PaymentMethodSummary = {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
};

export type BillingAccount = {
  currentPlan: { slug: string; name: string; level: number };
  subscription: {
    status: string;
    planSlug: string;
    currentPeriodEnd: Date | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  paymentMethods: PaymentMethodSummary[];
  address: BillingAddress | null;
  canCancel: boolean;
};

export async function getBillingOverview(userId: string) {
  const [user, plans, topUpPacks] = await Promise.all([
    repo.getUserWithBilling(userId),
    listActivePlans(),
    repo.listActiveCreditPacks(),
  ]);

  const currentPlan = plans.find((p) => p.slug === user.subscriptionTier) ?? plans[0];
  const highestLevel = Math.max(...plans.map((p) => p.level), 0);

  return {
    currentPlan: {
      slug: currentPlan?.slug ?? user.subscriptionTier,
      name: currentPlan?.name ?? user.subscriptionTier,
      level: currentPlan?.level ?? 0,
    },
    credits: user.credits,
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

function mapStripeAddress(
  address: Stripe.Address | null | undefined
): BillingAddress | null {
  if (!address?.line1 || !address.city || !address.postal_code || !address.country) {
    return null;
  }
  return {
    line1: address.line1,
    line2: address.line2 ?? undefined,
    city: address.city,
    state: address.state ?? undefined,
    postalCode: address.postal_code,
    country: address.country.toUpperCase(),
  };
}

function getDefaultPaymentMethodId(customer: Stripe.Customer): string | null {
  const defaultPm = customer.invoice_settings?.default_payment_method;
  if (!defaultPm) return null;
  return typeof defaultPm === "string" ? defaultPm : defaultPm.id;
}

export async function getBillingAccount(userId: string): Promise<BillingAccount> {
  const [overview, user] = await Promise.all([
    getBillingOverview(userId),
    repo.getUserWithBilling(userId),
  ]);

  let paymentMethods: PaymentMethodSummary[] = [];
  let address: BillingAddress | null = null;

  if (user.stripeCustomerId) {
    const stripe = getStripe();
    const [customer, paymentMethodList] = await Promise.all([
      stripe.customers.retrieve(user.stripeCustomerId),
      stripe.paymentMethods.list({ customer: user.stripeCustomerId, type: "card" }),
    ]);

    if (!customer.deleted) {
      const defaultPmId = getDefaultPaymentMethodId(customer);
      address = mapStripeAddress(customer.address);
      paymentMethods = paymentMethodList.data.map((pm) => ({
        id: pm.id,
        brand: pm.card?.brand ?? "card",
        last4: pm.card?.last4 ?? "????",
        expMonth: pm.card?.exp_month ?? 0,
        expYear: pm.card?.exp_year ?? 0,
        isDefault: pm.id === defaultPmId,
      }));
    }
  }

  const subscription = user.billingSubscription;
  const paidPlan = overview.plans.find((p) => p.slug === subscription?.planSlug);
  const canCancel = Boolean(
    subscription &&
      ["active", "trialing", "past_due"].includes(subscription.status) &&
      !subscription.cancelAtPeriodEnd &&
      paidPlan?.purchasable
  );

  return {
    currentPlan: overview.currentPlan,
    subscription: subscription
      ? {
          status: subscription.status,
          planSlug: subscription.planSlug,
          currentPeriodEnd: subscription.currentPeriodEnd,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        }
      : null,
    paymentMethods,
    address,
    canCancel,
  };
}

export async function deletePaymentMethod(userId: string, paymentMethodId: string) {
  const user = await repo.getUserWithBilling(userId);
  if (!user.stripeCustomerId) {
    throw new Error("No billing account found");
  }

  const stripe = getStripe();
  const paymentMethodList = await stripe.paymentMethods.list({
    customer: user.stripeCustomerId,
    type: "card",
  });

  const target = paymentMethodList.data.find((pm) => pm.id === paymentMethodId);
  if (!target) {
    throw new Error("Payment method not found");
  }

  const hasActiveSubscription = Boolean(
    user.billingSubscription &&
      ["active", "trialing", "past_due"].includes(user.billingSubscription.status)
  );

  if (hasActiveSubscription && paymentMethodList.data.length <= 1) {
    throw new Error(
      "Cannot remove your only payment method while you have an active subscription"
    );
  }

  await stripe.paymentMethods.detach(paymentMethodId);
  return { success: true };
}

export async function updateBillingAddress(userId: string, raw: unknown) {
  const address = billingAddressSchema.parse(raw);
  const customerId = await getOrCreateStripeCustomer(userId);
  const stripe = getStripe();

  await stripe.customers.update(customerId, {
    address: {
      line1: address.line1,
      line2: address.line2 || undefined,
      city: address.city,
      state: address.state || undefined,
      postal_code: address.postalCode,
      country: address.country,
    },
  });

  return { address };
}

export async function listActiveTopUpPacks() {
  return repo.listActiveCreditPacks();
}

export async function createCreditTopUpIntent(userId: string, raw: unknown) {
  const { packSlug } = creditPurchaseSchema.parse(raw);
  const pack = await repo.getCreditPackBySlug(packSlug);
  if (!pack || !pack.isActive) throw new Error("Invalid credit pack");
  if (pack.priceCents <= 0 || pack.credits <= 0) {
    throw new Error("Credit pack is not purchasable");
  }

  const customerId = await getOrCreateStripeCustomer(userId);
  const stripe = getStripe();

  const paymentIntent = await stripe.paymentIntents.create({
    amount: pack.priceCents,
    currency: "usd",
    customer: customerId,
    metadata: {
      userId,
      packSlug: pack.slug,
      credits: String(pack.credits),
      type: "credit_top_up",
    },
    automatic_payment_methods: { enabled: true },
  });

  if (!paymentIntent.client_secret) {
    throw new Error("Failed to create payment intent");
  }

  return { clientSecret: paymentIntent.client_secret };
}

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

  const userId = paymentIntent.metadata.userId;
  const credits = Number.parseInt(paymentIntent.metadata.credits ?? "", 10);
  const packSlug = paymentIntent.metadata.packSlug;

  if (!userId || !packSlug || !Number.isFinite(credits) || credits <= 0) return;

  await grantCredits(
    userId,
    credits,
    CREDIT_TRANSACTION_TYPES.topUp,
    paymentIntent.id,
    `Credit top-up: ${packSlug}`
  );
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
    case "invoice.paid":
      await handleInvoicePaid(event.data.object as Stripe.Invoice);
      break;
    case "payment_intent.succeeded":
      await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
      break;
    default:
      break;
  }
}
