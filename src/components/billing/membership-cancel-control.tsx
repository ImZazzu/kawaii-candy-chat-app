"use client";

import { CancelSubscriptionButton } from "@/components/billing/cancel-subscription-button";
import { Button } from "@/components/ui/button";

interface MembershipCancelControlProps {
  canCancel: boolean;
  subscription: {
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  onCanceled: () => void;
}

type CancelState =
  | { kind: "cancelable" }
  | { kind: "canceling"; endDate: string }
  | { kind: "free" };

const ACTIVE_STATUSES = new Set(["active", "trialing", "past_due"]);

function getCancelState(
  canCancel: boolean,
  subscription: MembershipCancelControlProps["subscription"]
): CancelState {
  if (
    subscription &&
    subscription.cancelAtPeriodEnd &&
    subscription.currentPeriodEnd &&
    ACTIVE_STATUSES.has(subscription.status)
  ) {
    const end = new Date(subscription.currentPeriodEnd);
    if (end > new Date()) {
      return { kind: "canceling", endDate: end.toLocaleDateString() };
    }
  }

  if (canCancel) {
    return { kind: "cancelable" };
  }

  return { kind: "free" };
}

export function MembershipCancelControl({
  canCancel,
  subscription,
  onCanceled,
}: MembershipCancelControlProps) {
  const state = getCancelState(canCancel, subscription);

  if (state.kind === "cancelable") {
    return <CancelSubscriptionButton onCanceled={onCanceled} />;
  }

  if (state.kind === "canceling") {
    return (
      <div className="flex flex-col items-end gap-1">
        <Button variant="outline" disabled>
          Cancel subscription
        </Button>
        <p className="text-xs text-muted-foreground">
          Your subscription ends on {state.endDate}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant="outline" disabled>
        Cancel subscription
      </Button>
      <p className="text-xs text-muted-foreground">You are on the free plan</p>
    </div>
  );
}
