"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MembershipCancelControl } from "@/components/billing/membership-cancel-control";
import type { BillingAccount } from "@/lib/billing/service";

interface SerializedBillingAccount {
  currentPlan: BillingAccount["currentPlan"];
  subscription: {
    status: string;
    planSlug: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
    source: string;
    isAdminGrant: boolean;
  } | null;
  isPaidPlan: boolean;
  canCancel: boolean;
}

interface BillingClientProps {
  initialAccount: SerializedBillingAccount;
}

export function BillingClient({ initialAccount }: BillingClientProps) {
  const router = useRouter();
  const account = initialAccount;
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const periodEnd = account.subscription?.currentPeriodEnd
    ? new Date(account.subscription.currentPeriodEnd)
    : null;
  const renewalDate = periodEnd?.toLocaleDateString() ?? null;
  const isAdminGrant = account.subscription?.isAdminGrant ?? false;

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
                {isAdminGrant ? <Badge variant="outline">Admin grant</Badge> : null}
                {account.subscription.cancelAtPeriodEnd && renewalDate && (
                  <span className="text-xs text-muted-foreground">Access until {renewalDate}</span>
                )}
                {!account.subscription.cancelAtPeriodEnd && renewalDate && (
                  <span className="text-xs text-muted-foreground">
                    {isAdminGrant ? "Expires" : "Renews"} {renewalDate}
                  </span>
                )}
              </div>
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              Payment methods and billing details are collected during checkout when you upgrade or
              top up credits.
            </p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <Button asChild>
              <Link href="/upgrade">Change plan</Link>
            </Button>
            <MembershipCancelControl
              canCancel={account.canCancel}
              subscription={account.subscription}
              onCanceled={() =>
                handleRefresh("Subscription will cancel at the end of your billing period.")
              }
            />
          </div>
        </div>
      </GlowCard>
    </div>
  );
}
