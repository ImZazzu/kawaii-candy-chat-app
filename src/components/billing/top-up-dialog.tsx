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
import type { TopUpPack } from "@/components/billing/top-up-comparison";

interface TopUpDialogProps {
  pack: TopUpPack | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

function TopUpForm({
  pack,
  onSuccess,
  onClose,
}: {
  pack: TopUpPack;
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
        return_url: `${window.location.origin}/upgrade?success=1`,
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
        Purchase <span className="font-medium text-foreground">{pack.credits.toLocaleString()} credits</span>{" "}
        for ${(pack.priceCents / 100).toFixed(2)}
      </p>
      <PaymentElement />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <DialogFooter className="px-0 pb-0">
        <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={!stripe || submitting}>
          {submitting ? "Processing..." : "Buy credits"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function TopUpDialog({ pack, open, onOpenChange, onSuccess }: TopUpDialogProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !pack) {
      setClientSecret(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    void (async () => {
      try {
        const res = await fetch("/api/billing/credits/purchase", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ packSlug: pack.slug }),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Could not start purchase");
        if (!cancelled) setClientSecret(result.clientSecret);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not start purchase");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, pack]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Top up credits</DialogTitle>
          <DialogDescription>Complete your one-time credit purchase.</DialogDescription>
        </DialogHeader>
        {loading && <p className="text-sm text-muted-foreground">Preparing checkout...</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {clientSecret && pack && (
          <StripeElements clientSecret={clientSecret}>
            <TopUpForm pack={pack} onSuccess={onSuccess} onClose={() => onOpenChange(false)} />
          </StripeElements>
        )}
      </DialogContent>
    </Dialog>
  );
}
