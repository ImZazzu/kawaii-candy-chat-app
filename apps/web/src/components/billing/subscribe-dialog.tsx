"use client";

import { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckoutProvider, preloadStripe } from "@/components/billing/stripe-provider";
import { CheckoutPaymentForm } from "@/components/billing/checkout-payment-form";
import { formatPlanPrice } from "@kawaii/core/billing/format-plan-price";
import type { BillingPlan } from "@/components/billing/plan-comparison";

interface SubscribeDialogProps {
  plan: BillingPlan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (message: string) => void;
}

async function pollBillingUntilPlan(planSlug: string) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const res = await fetch("/api/billing");
    const data = (await res.json()) as { currentPlan?: { slug?: string } };
    if (data.currentPlan?.slug === planSlug) {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}

export function SubscribeDialog({ plan, open, onOpenChange, onSuccess }: SubscribeDialogProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const subscribeGenerationRef = useRef(0);
  const planSlug = plan?.slug ?? null;

  useEffect(() => {
    preloadStripe();
  }, []);

  useEffect(() => {
    if (!open || !planSlug) {
      setClientSecret(null);
      setError(null);
      return;
    }

    const generation = ++subscribeGenerationRef.current;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setClientSecret(null);

    void (async () => {
      try {
        const res = await fetch("/api/billing/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planSlug }),
        });
        const result = (await res.json()) as { clientSecret?: string; error?: string };
        if (!res.ok) throw new Error(result.error || "Could not start subscription");
        if (!result.clientSecret) throw new Error("Missing payment session");
        if (!cancelled && generation === subscribeGenerationRef.current) {
          setClientSecret(result.clientSecret);
        }
      } catch (err) {
        if (!cancelled && generation === subscribeGenerationRef.current) {
          setError(err instanceof Error ? err.message : "Could not start subscription");
        }
      } finally {
        if (!cancelled && generation === subscribeGenerationRef.current) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, planSlug]);

  async function handleConfirmed(sessionId: string) {
    if (!plan) return;

    const fulfillRes = await fetch("/api/billing/subscribe/fulfill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
    const fulfillData = (await fulfillRes.json()) as {
      planSlug?: string;
      error?: string;
    };

    if (!fulfillRes.ok) {
      throw new Error(fulfillData.error || "Could not activate subscription");
    }

    const synced = await pollBillingUntilPlan(plan.slug);
    if (synced) {
      onSuccess(`You're now on ${plan.name}.`);
      return;
    }

    onSuccess(`Subscription received. Your ${plan.name} plan will appear shortly once confirmed.`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-4 overflow-hidden sm:max-w-md">
        <DialogHeader className="shrink-0">
          <DialogTitle>Subscribe to {plan?.name ?? "plan"}</DialogTitle>
          <DialogDescription>
            Enter your payment details to complete your subscription.
          </DialogDescription>
        </DialogHeader>
        {loading && <p className="shrink-0 text-sm text-muted-foreground">Preparing checkout...</p>}
        {error && <p className="shrink-0 text-sm text-red-400">{error}</p>}
        {clientSecret && plan && (
          <div className="flex min-h-0 flex-1 flex-col">
            <CheckoutProvider clientSecret={clientSecret}>
              <CheckoutPaymentForm
                summary={
                  <p className="text-sm text-muted-foreground">
                    Subscribe to <span className="font-medium text-foreground">{plan.name}</span> at{" "}
                    {formatPlanPrice(plan.priceCents, plan.billingInterval)}
                  </p>
                }
                submitLabel="Subscribe"
                onConfirmed={handleConfirmed}
                onClose={() => onOpenChange(false)}
              />
            </CheckoutProvider>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
