import { test, expect, vi, beforeEach } from "vitest";

const {
  mockGetUserWithBilling,
  mockPaymentMethodsList,
  mockPaymentMethodsDetach,
} = vi.hoisted(() => ({
  mockGetUserWithBilling: vi.fn(),
  mockPaymentMethodsList: vi.fn(),
  mockPaymentMethodsDetach: vi.fn(),
}));

vi.mock("@/lib/billing/repository", () => ({
  getUserWithBilling: mockGetUserWithBilling,
}));

vi.mock("@/lib/billing/stripe", () => ({
  getStripe: () => ({
    paymentMethods: {
      list: mockPaymentMethodsList,
      detach: mockPaymentMethodsDetach,
    },
  }),
}));

import { deletePaymentMethod } from "@/lib/billing/service";

beforeEach(() => {
  vi.clearAllMocks();
  mockGetUserWithBilling.mockResolvedValue({
    stripeCustomerId: "cus_123",
    billingSubscription: { status: "active" },
  });
});

test("deletePaymentMethod blocks removing the only card on an active subscription", async () => {
  mockPaymentMethodsList.mockResolvedValue({
    data: [{ id: "pm_only" }],
  });

  await expect(deletePaymentMethod("user-1", "pm_only")).rejects.toThrow(
    "Cannot remove your only payment method while you have an active subscription"
  );
  expect(mockPaymentMethodsDetach).not.toHaveBeenCalled();
});

test("deletePaymentMethod allows removing a card when another exists", async () => {
  mockPaymentMethodsList.mockResolvedValue({
    data: [{ id: "pm_1" }, { id: "pm_2" }],
  });

  await expect(deletePaymentMethod("user-1", "pm_1")).resolves.toEqual({ success: true });
  expect(mockPaymentMethodsDetach).toHaveBeenCalledWith("pm_1");
});

test("deletePaymentMethod allows removing the only card without an active subscription", async () => {
  mockGetUserWithBilling.mockResolvedValue({
    stripeCustomerId: "cus_123",
    billingSubscription: null,
  });
  mockPaymentMethodsList.mockResolvedValue({
    data: [{ id: "pm_only" }],
  });

  await expect(deletePaymentMethod("user-1", "pm_only")).resolves.toEqual({ success: true });
  expect(mockPaymentMethodsDetach).toHaveBeenCalledWith("pm_only");
});
