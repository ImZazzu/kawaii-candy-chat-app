export function formatPlanPrice(cents: number | null, interval: string | null): string {
  if (cents === null || cents <= 0) {
    return interval ? `$0/${interval}` : "$0";
  }

  const dollars = (cents / 100).toFixed(2);
  return interval ? `$${dollars}/${interval}` : `$${dollars}`;
}
