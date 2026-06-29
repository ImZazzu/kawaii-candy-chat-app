"use client";

import { useState } from "react";
import { CancelSubscriptionButton } from "@/components/billing/cancel-subscription-button";
import { Button } from "@/components/ui/button";

interface MembershipCancelControlProps {
  canCancel: boolean;
  canResume?: boolean;
  subscription: {
    status: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  onCanceled: () => void;
  onResumed?: () => void;
}

type CancelState =
  | { kind: "cancelable" }
  | { kind: "canceling"; endDate: string }
  | { kind: "free" };

const ACTIVE_STATUSES = new Set(["active", "trialing"]);

function getCancelState(
  canCancel: boolean,
  subscription: MembershipCancelControlProps["subscription"]
): CancelState {
  if (
    subscription &&
    subscription.cancelAtPeriodEnd &&
    ACTIVE_STATUSES.has(subscription.status)
  ) {
    if (subscription.currentPeriodEnd) {
      const end = new Date(subscription.currentPeriodEnd);
      if (end > new Date()) {
        return { kind: "canceling", endDate: end.toLocaleDateString() };
      }
    } else {
      return { kind: "canceling", endDate: "the end of your billing period" };
    }
  }

  if (canCancel) {
    return { kind: "cancelable" };
  }

  return { kind: "free" };
}

export function MembershipCancelControl({
  canCancel,
  canResume = false,
  subscription,
  onCanceled,
  onResumed,
}: MembershipCancelControlProps) {
  const state = getCancelState(canCancel, subscription);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleResume() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/resume-subscription", { method: "POST" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Could not resume subscription");
      if (onResumed) {
        onResumed();
      } else {
        onCanceled();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resume subscription");
    } finally {
      setLoading(false);
    }
  }

  if (state.kind === "cancelable") {
    return <CancelSubscriptionButton onCanceled={onCanceled} />;
  }

  if (state.kind === "canceling") {
    return (
      <div className="flex flex-col items-end gap-1">
        {canResume ? (
          <Button variant="outline" onClick={() => void handleResume()} disabled={loading}>
            {loading ? "Processing..." : "Keep subscription"}
          </Button>
        ) : (
          <Button variant="outline" disabled>
            Cancel subscription
          </Button>
        )}
        <p className="text-xs text-muted-foreground">
          Your subscription ends on {state.endDate}
        </p>
        {error && <p className="text-xs text-red-400">{error}</p>}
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
