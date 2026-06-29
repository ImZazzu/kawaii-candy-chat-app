import type Stripe from "stripe";
import { getAppUrl } from "../config/app-url";
import { ensurePlanStripePrice, isValidStripePriceId, syncCreditPackToStripe } from "./stripe-catalog";
import { getStripe } from "./stripe";

type CreditPackRecord = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  credits: number;
  priceCents: number;
  stripeProductId: string | null;
  stripePriceId: string | null;
};

type PlanRecord = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  priceCents: number | null;
  billingInterval: string | null;
  stripeProductId: string | null;
  stripePriceId: string | null;
};

function requireClientSecret(session: Stripe.Checkout.Session): string {
  if (!session.client_secret) {
    throw new Error("Failed to create checkout session");
  }
  return session.client_secret;
}

export async function createCreditTopUpCheckoutSession(params: {
  userId: string;
  customerId: string;
  pack: CreditPackRecord;
}) {
  const syncedPack = await syncCreditPackToStripe(params.pack);
  if (!isValidStripePriceId(syncedPack.stripePriceId)) {
    throw new Error("Credit pack is not available for purchase yet. Sync it in admin.");
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    ui_mode: "elements",
    customer: params.customerId,
    line_items: [{ price: syncedPack.stripePriceId, quantity: 1 }],
    metadata: {
      type: "credit_top_up",
      userId: params.userId,
      packSlug: syncedPack.slug,
      credits: String(syncedPack.credits),
    },
    return_url: `${getAppUrl()}/upgrade?success=1`,
  });

  return {
    clientSecret: requireClientSecret(session),
    sessionId: session.id,
  };
}

export async function createSubscriptionCheckoutSession(params: {
  userId: string;
  customerId: string;
  plan: PlanRecord;
}) {
  const syncedPlan = await ensurePlanStripePrice(params.plan);
  if (!isValidStripePriceId(syncedPlan.stripePriceId)) {
    throw new Error("This plan is not available for purchase yet");
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    ui_mode: "elements",
    customer: params.customerId,
    line_items: [{ price: syncedPlan.stripePriceId, quantity: 1 }],
    metadata: {
      type: "subscription_signup",
      userId: params.userId,
      planSlug: syncedPlan.slug,
    },
    subscription_data: {
      metadata: {
        userId: params.userId,
        planSlug: syncedPlan.slug,
      },
    },
    return_url: `${getAppUrl()}/upgrade?success=1`,
  });

  return {
    clientSecret: requireClientSecret(session),
    sessionId: session.id,
  };
}

export async function createPaymentMethodSetupSession(params: {
  userId: string;
  customerId: string;
}) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "setup",
    ui_mode: "elements",
    customer: params.customerId,
    metadata: {
      type: "payment_method_setup",
      userId: params.userId,
    },
    return_url: `${getAppUrl()}/settings/billing?success=1`,
  });

  return {
    clientSecret: requireClientSecret(session),
    sessionId: session.id,
  };
}
