import { isValidStripePriceId } from "@/lib/billing/stripe-price-id";

export type StripeSyncStatus = "free" | "synced" | "needs_interval" | "pending";

export function getStripeSyncStatus(plan: {
  priceCents: number | null;
  billingInterval: string | null;
  stripePriceId: string | null;
}): StripeSyncStatus {
  if (!plan.priceCents || plan.priceCents <= 0) return "free";
  if (!plan.billingInterval) return "needs_interval";
  if (isValidStripePriceId(plan.stripePriceId)) return "synced";
  return "pending";
}

export function stripeSyncLabel(status: StripeSyncStatus): string {
  switch (status) {
    case "free":
      return "No charge";
    case "synced":
      return "Stripe synced";
    case "needs_interval":
      return "Set interval";
    case "pending":
      return "Sync pending";
  }
}
