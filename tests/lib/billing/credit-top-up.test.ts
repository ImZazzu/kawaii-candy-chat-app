import { test, expect, vi, beforeEach } from "vitest";

const {
  mockIsEventProcessed,
  mockRecordEventProcessed,
  mockGrantCredits,
  mockFulfillCreditTopUp,
} = vi.hoisted(() => ({
  mockIsEventProcessed: vi.fn(),
  mockRecordEventProcessed: vi.fn(),
  mockGrantCredits: vi.fn(),
  mockFulfillCreditTopUp: vi.fn(),
}));

vi.mock("@kawaii/core/billing/repository", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@kawaii/core/billing/repository")>();
  return {
    ...actual,
    isEventProcessed: mockIsEventProcessed,
    recordEventProcessed: mockRecordEventProcessed,
  };
});

vi.mock("@kawaii/core/credits/credit-service", () => ({
  grantCredits: mockGrantCredits,
}));

vi.mock("@kawaii/core/billing/credit-top-up", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@kawaii/core/billing/credit-top-up")>();
  return {
    ...actual,
    fulfillCreditTopUp: mockFulfillCreditTopUp,
  };
});

import { handleWebhookEvent } from "@kawaii/core/billing/service";

beforeEach(() => {
  vi.clearAllMocks();
  mockIsEventProcessed.mockResolvedValue(false);
  mockRecordEventProcessed.mockResolvedValue(undefined);
  mockFulfillCreditTopUp.mockResolvedValue({ granted: true, balance: 120 });
});

test("payment_intent.succeeded grants top-up credits once", async () => {
  await handleWebhookEvent({
    id: "evt_1",
    type: "payment_intent.succeeded",
    data: {
      object: {
        id: "pi_123",
        metadata: {
          type: "credit_top_up",
          userId: "user-1",
          packSlug: "starter-100",
          credits: "100",
        },
      },
    },
  } as never);

  expect(mockFulfillCreditTopUp).toHaveBeenCalledWith({
    userId: "user-1",
    packSlug: "starter-100",
    credits: 100,
    referenceId: "pi_123",
  });
});

test("checkout.session.completed grants top-up credits from session metadata", async () => {
  await handleWebhookEvent({
    id: "evt_cs_1",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_123",
        payment_status: "paid",
        metadata: {
          type: "credit_top_up",
          userId: "user-1",
          packSlug: "starter-100",
          credits: "100",
        },
      },
    },
  } as never);

  expect(mockFulfillCreditTopUp).toHaveBeenCalledWith({
    userId: "user-1",
    packSlug: "starter-100",
    credits: 100,
    referenceId: "cs_123",
  });
});

test("fulfillCreditTopUp skips invalid metadata", async () => {
  const { fulfillCreditTopUp: actualFulfill } = await vi.importActual<
    typeof import("@kawaii/core/billing/credit-top-up")
  >("@kawaii/core/billing/credit-top-up");

  const result = await actualFulfill({
    userId: "",
    packSlug: "starter",
    credits: 0,
    referenceId: "",
  });

  expect(result.granted).toBe(false);
  expect(mockGrantCredits).not.toHaveBeenCalled();
});
