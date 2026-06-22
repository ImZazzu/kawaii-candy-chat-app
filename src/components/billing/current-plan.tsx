"use client";

import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CancelSubscriptionButton } from "@/components/billing/cancel-subscription-button";

interface CurrentPlanProps {
  planName: string;
  planSlug: string;
  subscription: {
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  onUpdatePaymentMethod: () => void;
  onSubscriptionCanceled: () => void;
}

export function CurrentPlan({
  planName,
  planSlug,
  subscription,
  onUpdatePaymentMethod,
  onSubscriptionCanceled,
}: CurrentPlanProps) {
  const renewalDate = subscription?.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString()
    : null;

  const canManage =
    subscription &&
    ["active", "trialing", "past_due"].includes(subscription.status) &&
    !subscription.cancelAtPeriodEnd;

  return (
    <GlowCard className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Current plan</p>
          <h2 className="mt-1 text-2xl font-bold">{planName}</h2>
          <p className="mt-1 text-sm text-muted-foreground font-mono">{planSlug}</p>
          {subscription && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge variant={subscription.status === "active" ? "default" : "secondary"}>
                {subscription.status}
              </Badge>
              {subscription.cancelAtPeriodEnd && (
                <span className="text-xs text-muted-foreground">Cancels at period end</span>
              )}
              {renewalDate && (
                <span className="text-xs text-muted-foreground">
                  {subscription.cancelAtPeriodEnd ? "Access until" : "Renews"} {renewalDate}
                </span>
              )}
            </div>
          )}
        </div>
        {subscription && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={onUpdatePaymentMethod}>
              Update payment method
            </Button>
            {canManage && (
              <CancelSubscriptionButton onCanceled={onSubscriptionCanceled} />
            )}
          </div>
        )}
      </div>
    </GlowCard>
  );
}
