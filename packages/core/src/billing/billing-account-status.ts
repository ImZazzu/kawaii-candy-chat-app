export type SubscriptionDisplayStatus = "renewing" | "ending" | "changing" | "admin";

export function deriveSubscriptionDisplayStatus(params: {
  isAdminGrant: boolean;
  cancelAtPeriodEnd: boolean;
  pendingPlanSlug: string | null;
}): SubscriptionDisplayStatus {
  if (params.pendingPlanSlug) return "changing";
  if (params.cancelAtPeriodEnd) return "ending";
  return "renewing";
}

export function resolveAccessTierAfterSync(params: {
  subscriptionStatus: string;
  stripePlanSlug: string;
  pendingPlanSlug: string | null;
  currentUserTier: string;
  defaultSlug: string;
}): { accessTier: string; clearPending: boolean } {
  const isActive = ["active", "trialing"].includes(params.subscriptionStatus);

  if (!isActive) {
    return { accessTier: params.defaultSlug, clearPending: true };
  }

  if (params.pendingPlanSlug) {
    if (params.stripePlanSlug === params.pendingPlanSlug) {
      return { accessTier: params.stripePlanSlug, clearPending: true };
    }
    return { accessTier: params.currentUserTier, clearPending: false };
  }

  return { accessTier: params.stripePlanSlug, clearPending: false };
}

export function shouldSkipTierPromotionOnPastDue(params: {
  status: string;
  stripePlanSlug: string;
  currentUserTier: string;
  stripePlanLevel: number;
  currentTierLevel: number;
}): boolean {
  return (
    params.status === "past_due" &&
    params.stripePlanLevel > params.currentTierLevel &&
    params.stripePlanSlug !== params.currentUserTier
  );
}
