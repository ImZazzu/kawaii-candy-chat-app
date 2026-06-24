"use client";

import { useEffect, useState } from "react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PaymentMethodDialog } from "@/components/billing/payment-method-dialog";
import type { PaymentMethodSummary } from "@/lib/billing/service";

interface BillingPaymentMethodsProps {
  paymentMethods: PaymentMethodSummary[];
  onUpdated: (message: string) => void;
}

function formatBrand(brand: string) {
  return brand.charAt(0).toUpperCase() + brand.slice(1);
}

export function BillingPaymentMethods({
  paymentMethods,
  onUpdated,
}: BillingPaymentMethodsProps) {
  const [methods, setMethods] = useState(paymentMethods);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMethods(paymentMethods);
  }, [paymentMethods]);

  async function handleRemove(id: string) {
    setRemovingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/billing/payment-method/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not remove payment method");
      setMethods((prev) => prev.filter((pm) => pm.id !== id));
      onUpdated("Payment method removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove payment method");
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <GlowCard className="p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Payment methods</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cards used for subscription renewals and purchases.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setDialogOpen(true)}>
          {methods.length > 0 ? "Update payment method" : "Add payment method"}
        </Button>
      </div>

      {methods.length === 0 ? (
        <p className="text-sm text-muted-foreground">No payment method on file.</p>
      ) : (
        <ul className="space-y-3">
          {methods.map((pm) => (
            <li
              key={pm.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/50 bg-muted/20 px-4 py-3"
            >
              <div>
                <p className="font-medium">
                  {formatBrand(pm.brand)} ···· {pm.last4}
                  {pm.isDefault ? (
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      (default)
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-muted-foreground">
                  Expires {pm.expMonth}/{pm.expYear}
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger render={<Button variant="outline" size="sm" />}>
                  Remove
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remove this card?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Future charges will use another saved card, if available.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep card</AlertDialogCancel>
                    <AlertDialogAction
                      disabled={removingId === pm.id}
                      onClick={(e) => {
                        e.preventDefault();
                        void handleRemove(pm.id);
                      }}
                    >
                      {removingId === pm.id ? "Removing..." : "Remove"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      <PaymentMethodDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={() => {
          onUpdated("Payment method updated.");
          setDialogOpen(false);
        }}
      />
    </GlowCard>
  );
}
