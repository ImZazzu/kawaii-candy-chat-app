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
import { formatPlanPrice } from "@kawaii/core/billing/format-plan-price";
import type { BillingPlan } from "@/components/billing/plan-comparison";

export type PlanChangeDirection = "upgrade" | "downgrade";

interface ChangePlanDialogProps {
  plan: BillingPlan | null;
  direction: PlanChangeDirection | null;
  currentPlanName: string;
  periodEnd: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (message: string) => void;
}

function PaymentConfirmForm({
  onSuccess,
  onClose,
}: {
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
        Confirm your payment to complete the plan upgrade.
      </p>
      <PaymentElement />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <DialogFooter className="px-0 pb-0">
        <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={!stripe || submitting}>
          {submitting ? "Processing..." : "Confirm payment"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ChangePlanDialog({
  plan,
  direction,
  currentPlanName,
  periodEnd,
  open,
  onOpenChange,
  onSuccess,
}: ChangePlanDialogProps) {
  const [step, setStep] = useState<"confirm" | "payment">("confirm");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setStep("confirm");
      setError(null);
      setClientSecret(null);
      setLoading(false);
    }
  }, [open]);

  if (!plan || !direction) return null;

  const formattedDate = periodEnd ? new Date(periodEnd).toLocaleDateString() : "your renewal date";

  async function handleConfirm() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/billing/change-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug: plan!.slug }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Could not change plan");

      if (result.requiresPaymentConfirmation && result.clientSecret) {
        setClientSecret(result.clientSecret);
        setStep("payment");
        return;
      }

      if (result.scheduled) {
        onSuccess(
          `Your plan will change to ${plan!.name} on ${new Date(result.effectiveDate).toLocaleDateString()}.`
        );
      } else {
        onSuccess(`Upgraded to ${plan!.name}. Your account has been updated.`);
      }
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change plan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {direction === "upgrade" ? `Upgrade to ${plan.name}` : `Switch to ${plan.name}`}
          </DialogTitle>
          <DialogDescription>
            {direction === "upgrade"
              ? "You'll be charged a prorated amount today for the remainder of your billing period."
              : `You'll keep ${currentPlanName} benefits until ${formattedDate}. ${plan.name} starts on ${formattedDate}.`}
          </DialogDescription>
        </DialogHeader>

        {step === "confirm" && (
          <>
            <p className="text-sm text-muted-foreground">
              New plan price: {formatPlanPrice(plan.priceCents, plan.billingInterval)}
            </p>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <DialogFooter className="px-0 pb-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="button" onClick={() => void handleConfirm()} disabled={loading}>
                {loading
                  ? "Processing..."
                  : direction === "upgrade"
                    ? "Confirm upgrade"
                    : "Schedule switch"}
              </Button>
            </DialogFooter>
          </>
        )}

        {step === "payment" && clientSecret && (
          <StripeElements clientSecret={clientSecret}>
            <PaymentConfirmForm
              onSuccess={() =>
                onSuccess(`Upgraded to ${plan.name}. Your account has been updated.`)
              }
              onClose={() => onOpenChange(false)}
            />
          </StripeElements>
        )}
      </DialogContent>
    </Dialog>
  );
}
