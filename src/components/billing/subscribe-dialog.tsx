"use client";

import { useEffect, useState } from "react";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { StripeElements } from "@/components/billing/stripe-provider";
import type { BillingPlan } from "@/components/billing/plan-comparison";

interface SubscribeDialogProps {
  plan: BillingPlan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

function formatPrice(cents: number | null, interval: string | null) {
  if (cents === null || cents === 0) return "Free";
  const dollars = (cents / 100).toFixed(2);
  return interval ? `$${dollars}/${interval}` : `$${dollars}`;
}

function SubscribeForm({
  plan,
  onSuccess,
  onClose,
}: {
  plan: BillingPlan;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setSubmitting(true);
    setError(null);

    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/settings/billing`,
      },
      redirect: "if_required",
    });

    if (confirmError) {
      setError(confirmError.message ?? "Payment failed");
      setSubmitting(false);
      return;
    }

    onSuccess();
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Subscribe to <span className="font-medium text-foreground">{plan.name}</span> at{" "}
        {formatPrice(plan.priceCents, plan.billingInterval)}
      </p>
      <PaymentElement />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <DialogFooter className="px-0 pb-0">
        <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={!stripe || submitting}>
          {submitting ? "Processing..." : "Subscribe"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function SubscribeDialog({ plan, open, onOpenChange, onSuccess }: SubscribeDialogProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !plan) {
      setClientSecret(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    void (async () => {
      try {
        const res = await fetch("/api/billing/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planSlug: plan.slug }),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Could not start subscription");
        if (!cancelled) setClientSecret(result.clientSecret);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not start subscription");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, plan]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Subscribe to {plan?.name ?? "plan"}</DialogTitle>
          <DialogDescription>
            Enter your payment details to complete your subscription.
          </DialogDescription>
        </DialogHeader>
        {loading && <p className="text-sm text-muted-foreground">Preparing checkout...</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {clientSecret && plan && (
          <StripeElements clientSecret={clientSecret}>
            <SubscribeForm
              plan={plan}
              onSuccess={onSuccess}
              onClose={() => onOpenChange(false)}
            />
          </StripeElements>
        )}
      </DialogContent>
    </Dialog>
  );
}
