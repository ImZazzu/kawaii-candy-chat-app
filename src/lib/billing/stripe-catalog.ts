import type Stripe from "stripe";
import { prisma } from "@/lib/db";
import { isValidStripePriceId } from "./stripe-price-id";
import { getStripe } from "./stripe";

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

function isPaidPlan(plan: Pick<PlanRecord, "priceCents" | "billingInterval">): boolean {
  return Boolean(plan.priceCents && plan.priceCents > 0 && plan.billingInterval);
}

async function priceMatchesExisting(
  stripe: Stripe,
  priceId: string,
  priceCents: number,
  billingInterval: string
): Promise<boolean> {
  try {
    const price = await stripe.prices.retrieve(priceId);
    return (
      price.unit_amount === priceCents &&
      price.recurring?.interval === billingInterval &&
      price.active
    );
  } catch {
    return false;
  }
}

export async function ensurePlanStripePrice(plan: PlanRecord): Promise<PlanRecord> {
  if (!isPaidPlan(plan)) return plan;

  if (isValidStripePriceId(plan.stripePriceId)) {
    const stripe = getStripe();
    const matches = await priceMatchesExisting(
      stripe,
      plan.stripePriceId,
      plan.priceCents!,
      plan.billingInterval!
    );
    if (matches) return plan;
  }

  return syncPlanToStripe({
    ...plan,
    stripePriceId: isValidStripePriceId(plan.stripePriceId) ? plan.stripePriceId : null,
  });
}

export async function syncPlanToStripe(plan: PlanRecord): Promise<PlanRecord> {
  if (!isPaidPlan(plan)) {
    return plan;
  }

  const stripe = getStripe();
  const priceCents = plan.priceCents!;
  const billingInterval = plan.billingInterval as "month" | "year";

  let productId = plan.stripeProductId;
  if (!productId) {
    const product = await stripe.products.create({
      name: plan.name,
      description: plan.description ?? undefined,
      metadata: { planSlug: plan.slug },
    });
    productId = product.id;
  } else {
    await stripe.products.update(productId, {
      name: plan.name,
      description: plan.description ?? undefined,
      metadata: { planSlug: plan.slug },
    });
  }

  let priceId = isValidStripePriceId(plan.stripePriceId) ? plan.stripePriceId : null;
  if (
    priceId &&
    (await priceMatchesExisting(stripe, priceId, priceCents, billingInterval))
  ) {
    return { ...plan, stripeProductId: productId, stripePriceId: priceId };
  }

  if (priceId) {
    await stripe.prices.update(priceId, { active: false });
  }

  const newPrice = await stripe.prices.create({
    product: productId,
    unit_amount: priceCents,
    currency: "usd",
    recurring: { interval: billingInterval },
    metadata: { planSlug: plan.slug },
  });
  priceId = newPrice.id;

  const updated = await prisma.subscriptionPlan.update({
    where: { id: plan.id },
    data: { stripeProductId: productId, stripePriceId: priceId },
  });

  return updated;
}

export { getStripeSyncStatus } from "./stripe-sync-status";
export { isValidStripePriceId } from "./stripe-price-id";
