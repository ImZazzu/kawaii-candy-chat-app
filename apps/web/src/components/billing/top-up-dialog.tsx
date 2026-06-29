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
import type { TopUpPack } from "@/components/billing/top-up-comparison";

interface TopUpDialogProps {
  pack: TopUpPack | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (message: string) => void;
  onPreparingChange?: (packSlug: string | null) => void;
}

async function pollCreditsUntilIncreased(priorBalance: number, expectedIncrease: number) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const res = await fetch("/api/billing/credits/balance");
    const data = (await res.json()) as { credits?: number };
    if (typeof data.credits === "number" && data.credits >= priorBalance + expectedIncrease) {
      return data.credits;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return null;
}

export function TopUpDialog({
  pack,
  open,
  onOpenChange,
  onSuccess,
  onPreparingChange,
}: TopUpDialogProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [priorBalance, setPriorBalance] = useState<number | null>(null);
  const purchaseGenerationRef = useRef(0);
  const packSlug = pack?.slug ?? null;

  useEffect(() => {
    preloadStripe();
  }, []);

  useEffect(() => {
    if (!open || !packSlug) {
      setClientSecret(null);
      setError(null);
      setLoading(false);
      setPriorBalance(null);
      onPreparingChange?.(null);
      return;
    }

    const generation = ++purchaseGenerationRef.current;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setClientSecret(null);
    onPreparingChange?.(packSlug);

    void (async () => {
      try {
        const [purchaseRes, balanceRes] = await Promise.all([
          fetch("/api/billing/credits/purchase", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ packSlug }),
          }),
          fetch("/api/billing/credits/balance"),
        ]);

        const result = (await purchaseRes.json()) as {
          clientSecret?: string;
          error?: string;
        };
        const balanceData = (await balanceRes.json()) as { credits?: number };

        if (!purchaseRes.ok) throw new Error(result.error || "Could not start purchase");
        if (!result.clientSecret) throw new Error("Missing payment session");

        if (!cancelled && generation === purchaseGenerationRef.current) {
          setClientSecret(result.clientSecret);
          setPriorBalance(typeof balanceData.credits === "number" ? balanceData.credits : 0);
        }
      } catch (err) {
        if (!cancelled && generation === purchaseGenerationRef.current) {
          setError(err instanceof Error ? err.message : "Could not start purchase");
        }
      } finally {
        if (!cancelled && generation === purchaseGenerationRef.current) {
          setLoading(false);
          onPreparingChange?.(null);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only refetch when dialog/pack changes
  }, [open, packSlug]);

  async function handleConfirmed(sessionId: string) {
    if (!pack) return;

    const fulfillRes = await fetch("/api/billing/credits/fulfill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    });
    const fulfillData = (await fulfillRes.json()) as {
      granted?: boolean;
      balance?: number | null;
      error?: string;
    };

    if (!fulfillRes.ok) {
      throw new Error(fulfillData.error || "Could not apply credits");
    }

    const startBalance = priorBalance ?? fulfillData.balance ?? 0;
    const updated =
      typeof fulfillData.balance === "number"
        ? fulfillData.balance
        : await pollCreditsUntilIncreased(startBalance, pack.credits);

    if (updated !== null && updated >= startBalance + pack.credits) {
      onSuccess(`${pack.credits.toLocaleString()} credits added to your account.`);
      return;
    }

    onSuccess("Payment received. Credits will appear shortly once confirmed.");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-4 overflow-hidden sm:max-w-md">
        <DialogHeader className="shrink-0">
          <DialogTitle>Top up credits</DialogTitle>
          <DialogDescription>Complete your one-time credit purchase.</DialogDescription>
        </DialogHeader>
        {loading && <p className="shrink-0 text-sm text-muted-foreground">Preparing checkout...</p>}
        {error && <p className="shrink-0 text-sm text-red-400">{error}</p>}
        {clientSecret && pack && (
          <div className="flex min-h-0 flex-1 flex-col">
            <CheckoutProvider clientSecret={clientSecret}>
              <CheckoutPaymentForm
                summary={
                  <p className="text-sm text-muted-foreground">
                    Purchase{" "}
                    <span className="font-medium text-foreground">
                      {pack.credits.toLocaleString()} credits
                    </span>
                  </p>
                }
                submitLabel="Buy credits"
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
