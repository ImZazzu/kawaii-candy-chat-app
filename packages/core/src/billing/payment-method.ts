import { getAppUrl } from "../config/app-url";
import { createPaymentMethodSetupSession } from "./checkout-sessions";
import { getOrCreateStripeCustomer } from "./stripe-customer";
import { getStripe } from "./stripe";

export async function createBillingPortalSession(userId: string) {
  const customerId = await getOrCreateStripeCustomer(userId);
  const stripe = getStripe();

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${getAppUrl()}/settings/billing`,
  });

  if (!session.url) {
    throw new Error("Failed to create billing portal session");
  }

  return { url: session.url };
}

export async function createPaymentMethodSetupCheckout(userId: string) {
  const customerId = await getOrCreateStripeCustomer(userId);
  return createPaymentMethodSetupSession({ userId, customerId });
}

/** @deprecated Use createPaymentMethodSetupCheckout */
export async function createPaymentMethodSetupIntent(userId: string) {
  return createPaymentMethodSetupCheckout(userId);
}

export async function setDefaultPaymentMethodFromSetup(userId: string, setupIntentId: string) {
  const customerId = await getOrCreateStripeCustomer(userId);
  const stripe = getStripe();
  const setupIntent = await stripe.setupIntents.retrieve(setupIntentId);

  if (setupIntent.status !== "succeeded") {
    throw new Error("Payment method setup was not completed");
  }

  const paymentMethodId =
    typeof setupIntent.payment_method === "string"
      ? setupIntent.payment_method
      : setupIntent.payment_method?.id;

  if (!paymentMethodId) {
    throw new Error("No payment method found on setup intent");
  }

  await stripe.customers.update(customerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
  });

  return { updated: true };
}

export async function finalizePaymentMethodSetupFromSession(userId: string, sessionId: string) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.metadata?.userId !== userId) {
    throw new Error("Unauthorized");
  }
  if (session.metadata?.type !== "payment_method_setup") {
    throw new Error("Invalid checkout session");
  }

  const setupIntentId =
    typeof session.setup_intent === "string"
      ? session.setup_intent
      : session.setup_intent?.id;

  if (!setupIntentId) {
    throw new Error("Setup was not completed");
  }

  return setDefaultPaymentMethodFromSetup(userId, setupIntentId);
}
