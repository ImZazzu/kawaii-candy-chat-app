export function getStripeSyncStatus(plan: {
  priceCents: number | null;
  stripePriceId: string | null;
}): "free" | "synced" | "pending" {
  if (!plan.priceCents || plan.priceCents <= 0) return "free";
  if (plan.stripePriceId) return "synced";
  return "pending";
}
