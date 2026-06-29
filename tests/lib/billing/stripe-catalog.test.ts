import { beforeEach, describe, expect, it, vi } from "vitest";

const mockPricesRetrieve = vi.fn();
const mockPricesCreate = vi.fn();
const mockPricesUpdate = vi.fn();
const mockProductsCreate = vi.fn();
const mockProductsUpdate = vi.fn();
const mockPlanUpdate = vi.fn();

vi.mock("@kawaii/core/billing/stripe", () => ({
  getStripe: () => ({
    prices: {
      retrieve: mockPricesRetrieve,
      create: mockPricesCreate,
      update: mockPricesUpdate,
    },
    products: {
      create: mockProductsCreate,
      update: mockProductsUpdate,
    },
  }),
}));

vi.mock("@kawaii/db", () => ({
  prisma: {
    subscriptionPlan: {
      update: mockPlanUpdate,
    },
  },
}));

const basePlan = {
  id: "plan-1",
  slug: "pro",
  name: "Pro",
  description: "Pro tier",
  priceCents: 999,
  billingInterval: "month",
  stripeProductId: "prod_existing",
  stripePriceId: "price_old",
};

describe("syncPlanToStripe", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPricesRetrieve.mockResolvedValue({
      unit_amount: 499,
      recurring: { interval: "month" },
      active: true,
    });
    mockPricesUpdate.mockResolvedValue({});
    mockPricesCreate.mockResolvedValue({ id: "price_new" });
    mockProductsUpdate.mockResolvedValue({});
    mockPlanUpdate.mockResolvedValue({
      ...basePlan,
      stripePriceId: "price_new",
    });
  });

  it("creates a new price when cents change and deactivates the old price", async () => {
    const { syncPlanToStripe } = await import("@kawaii/core/billing/stripe-catalog");

    const result = await syncPlanToStripe(basePlan);

    expect(mockPricesUpdate).toHaveBeenCalledWith("price_old", { active: false });
    expect(mockPricesCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        product: "prod_existing",
        unit_amount: 999,
        recurring: { interval: "month" },
      })
    );
    expect(mockPlanUpdate).toHaveBeenCalledWith({
      where: { id: "plan-1" },
      data: { stripeProductId: "prod_existing", stripePriceId: "price_new" },
    });
    expect(result.stripePriceId).toBe("price_new");
  });

  it("skips price recreation when existing price still matches", async () => {
    mockPricesRetrieve.mockResolvedValue({
      unit_amount: 999,
      recurring: { interval: "month" },
      active: true,
    });

    const { syncPlanToStripe } = await import("@kawaii/core/billing/stripe-catalog");
    const result = await syncPlanToStripe(basePlan);

    expect(mockPricesCreate).not.toHaveBeenCalled();
    expect(mockPricesUpdate).not.toHaveBeenCalled();
    expect(mockPlanUpdate).not.toHaveBeenCalled();
    expect(result.stripePriceId).toBe("price_old");
  });

  it("creates product and price for a new paid plan", async () => {
    mockProductsCreate.mockResolvedValue({ id: "prod_new" });
    mockPricesCreate.mockResolvedValue({ id: "price_new" });
    mockPlanUpdate.mockResolvedValue({
      ...basePlan,
      stripeProductId: "prod_new",
      stripePriceId: "price_new",
    });

    const { syncPlanToStripe } = await import("@kawaii/core/billing/stripe-catalog");
    await syncPlanToStripe({
      ...basePlan,
      stripeProductId: null,
      stripePriceId: null,
    });

    expect(mockProductsCreate).toHaveBeenCalled();
    expect(mockPricesCreate).toHaveBeenCalled();
  });

  it("replaces a numeric stripePriceId with a real Stripe price", async () => {
    const { syncPlanToStripe } = await import("@kawaii/core/billing/stripe-catalog");

    await syncPlanToStripe({
      ...basePlan,
      stripePriceId: "999",
    });

    expect(mockPricesCreate).toHaveBeenCalled();
    expect(mockPricesUpdate).not.toHaveBeenCalled();
  });
});
