"use client";

import { useState } from "react";
import {
  PaymentElement,
  useCheckoutElements,
} from "@stripe/react-stripe-js/checkout";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { toastApiError } from "@/lib/toast";

interface CheckoutPaymentFormProps {
  summary: React.ReactNode;
  submitLabel: string;
  onConfirmed: (sessionId: string) => Promise<void>;
  onClose: () => void;
}

export function CheckoutPaymentForm({
  summary,
  submitLabel,
  onConfirmed,
  onClose,
}: CheckoutPaymentFormProps) {
  const checkoutState = useCheckoutElements();
  const [submitting, setSubmitting] = useState(false);
  const [formReady, setFormReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkoutReady = checkoutState.type === "success";
  const checkoutError =
    checkoutState.type === "error" ? checkoutState.error.message : null;
  const canConfirm = checkoutReady && checkoutState.checkout.canConfirm;
  const totalAmount = checkoutReady ? checkoutState.checkout.total.total.amount : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!checkoutReady || !canConfirm) return;

    setSubmitting(true);
    setError(null);

    let confirmResult;
    try {
      confirmResult = await checkoutState.checkout.confirm({
        redirect: "if_required",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
      setSubmitting(false);
      return;
    }

    if (confirmResult.type === "error") {
      setError(confirmResult.error.message ?? "Payment failed");
      setSubmitting(false);
      return;
    }

    try {
      await onConfirmed(confirmResult.session.id);
      onClose();
    } catch (err) {
      toastApiError(err, "Could not complete purchase");
      setSubmitting(false);
    }
  }

  const buttonLabel = submitting
    ? "Processing..."
    : totalAmount
      ? `Pay ${totalAmount} now`
      : submitLabel;

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
        {summary}
        {totalAmount && (
          <p className="text-sm font-medium text-foreground">Total: {totalAmount}</p>
        )}
        <div>
          <PaymentElement
            onReady={() => setFormReady(true)}
            onLoadError={(event) => {
              setError(event.error?.message ?? "Could not load payment form");
            }}
          />
          {!formReady && !error && !checkoutError && (
            <p className="mt-2 text-sm text-muted-foreground">Loading payment form...</p>
          )}
        </div>
        {(error || checkoutError) && (
          <p className="text-sm text-red-400">{error ?? checkoutError}</p>
        )}
      </div>
      <DialogFooter className="mt-4 shrink-0 border-t pt-4 px-0 pb-0">
        <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!checkoutReady || !formReady || !canConfirm || submitting}
        >
          {buttonLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
