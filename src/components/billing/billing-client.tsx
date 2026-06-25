"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MembershipCancelControl } from "@/components/billing/membership-cancel-control";
import { UpdatePaymentMethodDialog } from "@/components/billing/update-payment-method-dialog";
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
    pendingPlanSlug: string | null;
    pendingPlanName: string | null;
  } | null;
  isPaidPlan: boolean;
  canCancel: boolean;
  canResume: boolean;
  canCancelScheduledChange: boolean;
  subscriptionStatus: BillingAccount["subscriptionStatus"];
  canUpdatePaymentMethod: boolean;
}

interface BillingClientProps {
  initialAccount: SerializedBillingAccount;
}

function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString();
}

export function BillingClient({ initialAccount }: BillingClientProps) {
  const router = useRouter();
  const account = initialAccount;
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);

  const periodEnd = account.subscription?.currentPeriodEnd ?? null;
  const renewalDate = formatDate(periodEnd);
  const isAdminGrant = account.subscription?.isAdminGrant ?? false;

  function handleRefresh(message: string) {
    setSuccessMessage(message);
    setActionError(null);
    router.refresh();
  }

  async function handleOpenBillingPortal() {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Could not open billing portal");
      window.location.href = result.url;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not open billing portal");
      setActionLoading(false);
    }
  }

  async function handleCancelScheduledChange() {
    setActionLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/billing/cancel-scheduled-change", { method: "POST" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Could not cancel scheduled change");
      handleRefresh("Your scheduled plan change has been canceled.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not cancel scheduled change");
    } finally {
      setActionLoading(false);
    }
  }

  function renderPeriodMessage() {
    if (!account.subscription || !renewalDate) return null;

    switch (account.subscriptionStatus) {
      case "ending":
        return (
          <p className="mt-3 text-sm text-muted-foreground">
            Your membership ends on {renewalDate}.
          </p>
        );
      case "changing":
        return (
          <p className="mt-3 text-sm text-muted-foreground">
            Your plan will change to {account.subscription.pendingPlanName ?? "your new plan"} on{" "}
            {renewalDate}. You&apos;ll keep {account.currentPlan.name} benefits until then.
          </p>
        );
      case "renewing":
      case "admin":
      default:
        return (
          <p className="mt-3 text-sm text-muted-foreground">
            Your membership renews on {renewalDate}.
          </p>
        );
    }
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      {successMessage && (
        <GlowCard className="border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
          {successMessage}
        </GlowCard>
      )}
      {actionError && (
        <GlowCard className="border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {actionError}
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
                {account.subscription.pendingPlanSlug && renewalDate ? (
                  <Badge variant="outline">
                    Changing to {account.subscription.pendingPlanName} on {renewalDate}
                  </Badge>
                ) : null}
              </div>
            )}
            {renderPeriodMessage()}
            <p className="mt-3 text-sm text-muted-foreground">
              Stripe subscriptions renew automatically on your renewal date. If a payment fails,
              your membership is moved to the free plan immediately. Update your payment method
              below, then resubscribe from the upgrade page.
            </p>
          </div>
          <div className="flex flex-col items-end gap-3">
            <Button asChild>
              <Link href="/upgrade">Change plan</Link>
            </Button>
            {account.canUpdatePaymentMethod && (
              <>
                <Button
                  variant="outline"
                  onClick={() => setPaymentDialogOpen(true)}
                  disabled={actionLoading}
                >
                  Update payment method
                </Button>
                <Button
                  variant="outline"
                  onClick={() => void handleOpenBillingPortal()}
                  disabled={actionLoading}
                >
                  Billing portal
                </Button>
              </>
            )}
            {account.canCancelScheduledChange && (
              <Button
                variant="outline"
                onClick={() => void handleCancelScheduledChange()}
                disabled={actionLoading}
              >
                Keep current plan
              </Button>
            )}
            <MembershipCancelControl
              canCancel={account.canCancel}
              canResume={account.canResume}
              subscription={account.subscription}
              onCanceled={() =>
                handleRefresh("Subscription will cancel at the end of your billing period.")
              }
              onResumed={() =>
                handleRefresh("Your subscription will renew at the end of your billing period.")
              }
            />
          </div>
        </div>
      </GlowCard>

      <UpdatePaymentMethodDialog
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        onSuccess={() => handleRefresh("Payment method updated successfully.")}
      />
    </div>
  );
}
