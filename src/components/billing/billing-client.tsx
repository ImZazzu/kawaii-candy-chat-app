"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CancelSubscriptionButton } from "@/components/billing/cancel-subscription-button";
import { BillingPaymentMethods } from "@/components/billing/billing-payment-methods";
import { BillingAddressForm } from "@/components/billing/billing-address-form";
import type { BillingAccount, BillingAddress, PaymentMethodSummary } from "@/lib/billing/service";

interface SerializedBillingAccount {
  currentPlan: BillingAccount["currentPlan"];
  subscription: {
    status: string;
    planSlug: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  paymentMethods: PaymentMethodSummary[];
  address: BillingAddress | null;
  canCancel: boolean;
}

interface BillingClientProps {
  initialAccount: SerializedBillingAccount;
}

export function BillingClient({ initialAccount }: BillingClientProps) {
  const router = useRouter();
  const account = initialAccount;
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const renewalDate = account.subscription?.currentPeriodEnd
    ? new Date(account.subscription.currentPeriodEnd).toLocaleDateString()
    : null;

  function handleRefresh(message: string) {
    setSuccessMessage(message);
    router.refresh();
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      {successMessage && (
        <GlowCard className="border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
          {successMessage}
        </GlowCard>
      )}

      <GlowCard className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Current membership</p>
            <h2 className="mt-1 text-2xl font-bold">{account.currentPlan.name}</h2>
            <p className="mt-1 font-mono text-sm text-muted-foreground">
              {account.currentPlan.slug}
            </p>
            {account.subscription && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge
                  variant={account.subscription.status === "active" ? "default" : "secondary"}
                >
                  {account.subscription.status}
                </Badge>
                {account.subscription.cancelAtPeriodEnd && (
                  <span className="text-xs text-muted-foreground">Cancels at period end</span>
                )}
                {renewalDate && (
                  <span className="text-xs text-muted-foreground">
                    {account.subscription.cancelAtPeriodEnd ? "Access until" : "Renews"}{" "}
                    {renewalDate}
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/upgrade">Change plan</Link>
            </Button>
            {account.canCancel && (
              <CancelSubscriptionButton
                onCanceled={() =>
                  handleRefresh(
                    "Subscription will cancel at the end of your billing period."
                  )
                }
              />
            )}
          </div>
        </div>
      </GlowCard>

      <BillingPaymentMethods
        paymentMethods={account.paymentMethods}
        onUpdated={handleRefresh}
      />

      <BillingAddressForm initialAddress={account.address} onSaved={handleRefresh} />
    </div>
  );
}
