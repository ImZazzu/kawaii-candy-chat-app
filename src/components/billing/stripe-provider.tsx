"use client";

import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { ReactNode, useMemo } from "react";

let stripePromise: Promise<Stripe | null> | null = null;

function getStripePromise(): Promise<Stripe | null> {
  if (!stripePromise) {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
      throw new Error("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not configured");
    }
    stripePromise = loadStripe(key);
  }
  return stripePromise;
}

interface StripeProviderProps {
  children: ReactNode;
}

export function StripeProvider({ children }: StripeProviderProps) {
  const stripe = useMemo(() => getStripePromise(), []);
  return <Elements stripe={stripe}>{children}</Elements>;
}

interface StripeElementsProps {
  clientSecret: string;
  children: ReactNode;
}

export function StripeElements({ clientSecret, children }: StripeElementsProps) {
  const stripe = useMemo(() => getStripePromise(), []);
  return (
    <Elements stripe={stripe} options={{ clientSecret }}>
      {children}
    </Elements>
  );
}
