"use client";

import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { CheckoutElementsProvider } from "@stripe/react-stripe-js/checkout";
import { ReactNode, useMemo } from "react";
import { stripeElementsAppearance } from "@kawaii/core/billing/stripe-appearance";

const stripePromises = new Map<string, Promise<Stripe>>();

export function getStripePromise(): Promise<Stripe> {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not configured");
  }

  const existing = stripePromises.get(key);
  if (existing) return existing;

  const promise = loadStripe(key).then((stripe) => {
    if (!stripe) {
      stripePromises.delete(key);
      throw new Error(
        "Stripe.js failed to load. Check your publishable key and disable ad blockers for localhost."
      );
    }
    return stripe;
  });

  stripePromises.set(key, promise);
  return promise;
}

/** Preload Stripe.js early in the session for lower Payment Element latency. */
export function preloadStripe(): void {
  void getStripePromise().catch(() => {
    // Surface errors when a checkout dialog opens.
  });
}

interface CheckoutProviderProps {
  clientSecret: string;
  children: ReactNode;
}

export function CheckoutProvider({ clientSecret, children }: CheckoutProviderProps) {
  const stripe = useMemo(() => getStripePromise(), []);
  const options = useMemo(
    () => ({
      clientSecret,
      elementsOptions: {
        appearance: stripeElementsAppearance,
      },
    }),
    [clientSecret]
  );

  return (
    <CheckoutElementsProvider stripe={stripe} options={options} key={clientSecret}>
      {children}
    </CheckoutElementsProvider>
  );
}

/** Legacy Payment Intent Elements — used for prorated plan-change upgrades only. */
interface StripeElementsProps {
  clientSecret: string;
  children: ReactNode;
}

export function StripeElements({ clientSecret, children }: StripeElementsProps) {
  const stripe = useMemo(() => getStripePromise(), []);
  const options = useMemo(
    () => ({
      clientSecret,
      appearance: stripeElementsAppearance,
    }),
    [clientSecret]
  );

  return (
    <Elements stripe={stripe} options={options} key={clientSecret}>
      {children}
    </Elements>
  );
}
