export function normalizeAppUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/$/, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^localhost(:\d+)?$/i.test(trimmed) || trimmed.startsWith("localhost:")) {
    return `http://${trimmed}`;
  }
  return `https://${trimmed}`;
}

function isLocalhostUrl(url: string): boolean {
  try {
    const { hostname } = new URL(normalizeAppUrl(url));
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

function platformAppUrl(): string | undefined {
  if (process.env.RAILWAY_PUBLIC_DOMAIN) {
    return `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return undefined;
}

function resolveConfiguredAppUrl(): string | undefined {
  const candidates = [
    process.env.APP_URL,
    process.env.NEXTAUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    platformAppUrl(),
  ];

  for (const candidate of candidates) {
    if (!candidate?.trim()) continue;
    const normalized = normalizeAppUrl(candidate);
    if (process.env.NODE_ENV === "production" && isLocalhostUrl(normalized)) {
      continue;
    }
    return normalized;
  }

  return undefined;
}

export function getAppUrl(): string {
  return resolveConfiguredAppUrl() ?? "http://localhost:3000";
}

export function getStripePublishableKey(): string {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not configured");
  }
  return key;
}
