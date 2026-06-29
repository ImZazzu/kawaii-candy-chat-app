"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckoutProvider, preloadStripe } from "@/components/billing/stripe-provider";
import { CheckoutPaymentForm } from "@/components/billing/checkout-payment-form";

interface UpdatePaymentMethodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function UpdatePaymentMethodDialog({
  open,
  onOpenChange,
  onSuccess,
}: UpdatePaymentMethodDialogProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    preloadStripe();
  }, []);

  useEffect(() => {
    if (!open) {
      setClientSecret(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    void (async () => {
      try {
        const res = await fetch("/api/billing/payment-method", { method: "POST" });
        const result = (await res.json()) as { clientSecret?: string; error?: string };
        if (!res.ok) throw new Error(result.error || "Could not start payment method setup");
        if (!result.clientSecret) throw new Error("Missing payment session");
        if (!cancelled) setClientSecret(result.clientSecret);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not start payment method setup");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  async function handleConfirmed(sessionId: string) {
    const res = await fetch("/api/billing/payment-method", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
    const result = (await res.json()) as { updated?: boolean; error?: string };
    if (!res.ok) {
      throw new Error(result.error || "Could not save payment method");
    }
    onSuccess();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-4 overflow-hidden sm:max-w-md">
        <DialogHeader className="shrink-0">
          <DialogTitle>Update payment method</DialogTitle>
          <DialogDescription>
            Save a card for future subscriptions and renewals. You can update this at any time.
          </DialogDescription>
        </DialogHeader>
        {loading && <p className="shrink-0 text-sm text-muted-foreground">Preparing form...</p>}
        {error && <p className="shrink-0 text-sm text-red-400">{error}</p>}
        {clientSecret && (
          <div className="flex min-h-0 flex-1 flex-col">
            <CheckoutProvider clientSecret={clientSecret}>
              <CheckoutPaymentForm
                summary={
                  <p className="text-sm text-muted-foreground">
                    Add or replace the card used for subscription renewals.
                  </p>
                }
                submitLabel="Save payment method"
                onConfirmed={handleConfirmed}
                onClose={() => onOpenChange(false)}
              />
            </CheckoutProvider>
          </div>
        )}
        {!loading && !clientSecret && !error && (
          <DialogFooter className="px-0 pb-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
