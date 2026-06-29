import { afterEach, describe, expect, it, vi } from "vitest";
import { getAppUrl, normalizeAppUrl } from "@kawaii/core/config/app-url";

describe("normalizeAppUrl", () => {
  it("normalizes production domain with https", () => {
    expect(normalizeAppUrl("https://kawaiicandy.ai")).toBe("https://kawaiicandy.ai");
    expect(normalizeAppUrl("https://kawaiicandy.ai/")).toBe("https://kawaiicandy.ai");
  });

  it("adds https for bare production host", () => {
    expect(normalizeAppUrl("kawaiicandy.ai")).toBe("https://kawaiicandy.ai");
  });

  it("uses http for localhost", () => {
    expect(normalizeAppUrl("http://localhost:3000")).toBe("http://localhost:3000");
    expect(normalizeAppUrl("localhost:3000")).toBe("http://localhost:3000");
  });

  it("trims whitespace and trailing slashes", () => {
    expect(normalizeAppUrl("  https://kawaiicandy.ai/  ")).toBe("https://kawaiicandy.ai");
  });
});

describe("getAppUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses NEXTAUTH_URL in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXTAUTH_URL", "http://localhost:3000");
    expect(getAppUrl()).toBe("http://localhost:3000");
  });

  it("skips localhost NEXTAUTH_URL in production and uses Railway domain", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXTAUTH_URL", "http://localhost:3000");
    vi.stubEnv("RAILWAY_PUBLIC_DOMAIN", "kawaiicandy.ai");
    expect(getAppUrl()).toBe("https://kawaiicandy.ai");
  });

  it("prefers explicit APP_URL in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("APP_URL", "https://kawaiicandy.ai");
    vi.stubEnv("NEXTAUTH_URL", "http://localhost:3000");
    expect(getAppUrl()).toBe("https://kawaiicandy.ai");
  });
});

describe("getStripeSyncStatus", () => {
  it("classifies free, synced, pending, and needs_interval plans", async () => {
    const { getStripeSyncStatus } = await import("@kawaii/core/billing/stripe-sync-status");
    expect(
      getStripeSyncStatus({ priceCents: null, billingInterval: null, stripePriceId: null })
    ).toBe("free");
    expect(
      getStripeSyncStatus({ priceCents: 0, billingInterval: null, stripePriceId: null })
    ).toBe("free");
    expect(
      getStripeSyncStatus({
        priceCents: 999,
        billingInterval: "month",
        stripePriceId: "price_123",
      })
    ).toBe("synced");
    expect(
      getStripeSyncStatus({ priceCents: 999, billingInterval: "month", stripePriceId: "999" })
    ).toBe("pending");
    expect(
      getStripeSyncStatus({ priceCents: 999, billingInterval: "month", stripePriceId: null })
    ).toBe("pending");
    expect(
      getStripeSyncStatus({ priceCents: 999, billingInterval: null, stripePriceId: null })
    ).toBe("needs_interval");
  });
});
