export function normalizeAppUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/$/, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^localhost(:\d+)?$/i.test(trimmed) || trimmed.startsWith("localhost:")) {
    return `http://${trimmed}`;
  }
  return `https://${trimmed}`;
}

export function getAppUrl(): string {
  const raw = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  return normalizeAppUrl(raw);
}

export function getStripePublishableKey(): string {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not configured");
  }
  return key;
}
