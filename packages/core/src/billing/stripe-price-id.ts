export function isValidStripePriceId(
  priceId: string | null | undefined
): priceId is string {
  return typeof priceId === "string" && priceId.startsWith("price_");
}
