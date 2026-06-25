import { getAppUrl } from "./app-url";
import { getOrCreateStripeCustomer } from "./service";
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

export async function createPaymentMethodSetupIntent(userId: string) {
  const customerId = await getOrCreateStripeCustomer(userId);
  const stripe = getStripe();

  const setupIntent = await stripe.setupIntents.create({
    customer: customerId,
    payment_method_types: ["card"],
    usage: "off_session",
  });

  if (!setupIntent.client_secret) {
    throw new Error("Failed to create payment method setup");
  }

  return { clientSecret: setupIntent.client_secret };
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
