const FREE_TIER_MAX_PERSONAS = 5;
const PAID_TIER_MAX_PERSONAS = 25;

export function getMaxPersonasForTier(tierSlug: string): number {
  if (tierSlug === "free") {
    return FREE_TIER_MAX_PERSONAS;
  }

  return PAID_TIER_MAX_PERSONAS;
}
