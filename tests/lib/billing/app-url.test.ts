import { describe, expect, it } from "vitest";
import { normalizeAppUrl } from "@/lib/billing/app-url";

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

describe("getStripeSyncStatus", () => {
  it("classifies free, synced, pending, and needs_interval plans", async () => {
    const { getStripeSyncStatus } = await import("@/lib/billing/stripe-sync-status");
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
