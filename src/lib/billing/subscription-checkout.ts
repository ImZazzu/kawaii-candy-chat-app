import type Stripe from "stripe";
import { getStripe } from "./stripe";
import { resolvePlanSlugFromSubscription, syncSubscription } from "./subscription-sync";

type SubscriptionCheckoutMetadata = {
  userId?: string;
  type?: string;
  planSlug?: string;
} | null | undefined;

function assertSubscriptionSignupSession(
  session: {
    metadata?: SubscriptionCheckoutMetadata;
    status?: string | null;
    subscription?: string | Stripe.Subscription | null;
  },
  userId: string
) {
  if (session.metadata?.userId !== userId) {
    throw new Error("Unauthorized");
  }
  if (session.metadata?.type !== "subscription_signup") {
    throw new Error("Invalid checkout session");
  }
}

function getSubscriptionId(session: Stripe.Checkout.Session): string | null {
  if (typeof session.subscription === "string") return session.subscription;
  return session.subscription?.id ?? null;
}

export async function fulfillSubscriptionFromCheckoutSession(
  userId: string,
  session: Stripe.Checkout.Session
) {
  assertSubscriptionSignupSession(session, userId);

  const subscriptionId = getSubscriptionId(session);
  if (session.status !== "complete" || !subscriptionId) {
    return null;
  }

  const stripe = getStripe();
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  await syncSubscription(subscription, userId);

  const planSlug =
    session.metadata?.planSlug ?? (await resolvePlanSlugFromSubscription(subscription));

  return {
    planSlug,
    subscriptionId,
    status: subscription.status,
  };
}

export async function fulfillSubscriptionFromSession(userId: string, sessionId: string) {
  const stripe = getStripe();

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const result = await fulfillSubscriptionFromCheckoutSession(userId, session);
    if (result) return result;

    if (attempt < 5) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  throw new Error("Subscription not completed");
}
