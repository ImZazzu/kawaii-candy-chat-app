import { test, expect, vi, beforeEach } from "vitest";
import { Prisma } from "@prisma/client";

const {
  mockTransaction,
  mockUserFindUnique,
  mockUserFindUniqueOrThrow,
  mockUserUpdate,
  mockCreditTransactionCreate,
} = vi.hoisted(() => ({
  mockTransaction: vi.fn(),
  mockUserFindUnique: vi.fn(),
  mockUserFindUniqueOrThrow: vi.fn(),
  mockUserUpdate: vi.fn(),
  mockCreditTransactionCreate: vi.fn(),
}));

vi.mock("@kawaii/db", () => ({
  prisma: {
    $transaction: (fn: (tx: unknown) => Promise<unknown>) => mockTransaction(fn),
    user: {
      findUnique: mockUserFindUnique,
      findUniqueOrThrow: mockUserFindUniqueOrThrow,
      update: mockUserUpdate,
    },
    creditTransaction: {
      create: mockCreditTransactionCreate,
    },
  },
}));

import { grantCredits, deductCredits } from "@kawaii/core/credits/credit-service";

beforeEach(() => {
  vi.clearAllMocks();
  mockTransaction.mockImplementation(async (fn) => {
    const tx = {
      creditTransaction: { create: mockCreditTransactionCreate },
      user: {
        findUniqueOrThrow: mockUserFindUniqueOrThrow,
        findUnique: mockUserFindUnique,
        update: mockUserUpdate,
      },
    };
    return fn(tx);
  });
});

test("grantCredits increases balance and records transaction", async () => {
  mockCreditTransactionCreate.mockResolvedValue({});
  mockUserFindUniqueOrThrow.mockResolvedValue({ credits: 30 });

  const result = await grantCredits("user-1", 20, "signup_bonus", "user-1", "Welcome bonus");

  expect(result).toEqual({ granted: true, balance: 30 });
  expect(mockCreditTransactionCreate).toHaveBeenCalled();
  expect(mockUserUpdate).toHaveBeenCalledWith({
    where: { id: "user-1" },
    data: { credits: { increment: 20 } },
  });
});

test("grantCredits is idempotent when reference already exists", async () => {
  mockCreditTransactionCreate.mockRejectedValue(
    new Prisma.PrismaClientKnownRequestError("duplicate", {
      code: "P2002",
      clientVersion: "test",
    })
  );
  mockUserFindUniqueOrThrow.mockResolvedValue({ credits: 20 });

  const result = await grantCredits("user-1", 20, "signup_bonus", "user-1");

  expect(result.granted).toBe(false);
  expect(result.balance).toBe(20);
  expect(mockUserUpdate).not.toHaveBeenCalled();
});

test("deductCredits throws when balance is insufficient", async () => {
  mockCreditTransactionCreate.mockResolvedValue({});
  mockUserFindUniqueOrThrow.mockResolvedValue({ credits: 5 });

  await expect(
    deductCredits("user-1", 10, "tip_sent", "tip-1:sent")
  ).rejects.toThrow("Insufficient credits");
});
