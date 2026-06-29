import { Prisma } from "@prisma/client";
import { prisma } from "@kawaii/db";
import type { CreditTransactionType } from "./constants";

type TxClient = Prisma.TransactionClient;

async function applyCreditChange(
  tx: TxClient,
  userId: string,
  amount: number,
  type: CreditTransactionType,
  referenceId?: string | null,
  description?: string | null
): Promise<boolean> {
  if (amount === 0) return false;

  if (amount < 0) {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
    if (user.credits + amount < 0) {
      throw new Error("Insufficient credits");
    }
  }

  try {
    await tx.creditTransaction.create({
      data: {
        userId,
        amount,
        type,
        referenceId: referenceId ?? null,
        description: description ?? null,
      },
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002" &&
      referenceId
    ) {
      return false;
    }
    throw err;
  }

  await tx.user.update({
    where: { id: userId },
    data: { credits: { increment: amount } },
  });

  return true;
}

export async function grantCredits(
  userId: string,
  amount: number,
  type: CreditTransactionType,
  referenceId?: string | null,
  description?: string | null
): Promise<{ granted: boolean; balance: number }> {
  if (amount <= 0) throw new Error("Grant amount must be positive");

  return prisma.$transaction(async (tx) => {
    const granted = await applyCreditChange(tx, userId, amount, type, referenceId, description);
    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { credits: true },
    });
    return { granted, balance: user.credits };
  });
}

export async function deductCredits(
  userId: string,
  amount: number,
  type: CreditTransactionType,
  referenceId?: string | null,
  description?: string | null
): Promise<{ deducted: boolean; balance: number }> {
  if (amount <= 0) throw new Error("Deduct amount must be positive");

  return prisma.$transaction(async (tx) => {
    const deducted = await applyCreditChange(
      tx,
      userId,
      -amount,
      type,
      referenceId,
      description
    );
    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { credits: true },
    });
    return { deducted, balance: user.credits };
  });
}

export async function getBalance(userId: string): Promise<number> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { credits: true },
  });
  return user?.credits ?? 0;
}

export async function transferCredits(
  fromUserId: string,
  toUserId: string,
  amount: number,
  referenceId: string,
  description?: string | null
): Promise<{ balance: number }> {
  if (amount <= 0) throw new Error("Transfer amount must be positive");

  return prisma.$transaction(async (tx) => {
    const tipper = await tx.user.findUniqueOrThrow({
      where: { id: fromUserId },
      select: { credits: true },
    });
    if (tipper.credits < amount) throw new Error("Insufficient credits");

    await applyCreditChange(
      tx,
      fromUserId,
      -amount,
      "tip_sent",
      `${referenceId}:sent`,
      description
    );
    await applyCreditChange(
      tx,
      toUserId,
      amount,
      "tip_received",
      `${referenceId}:received`,
      description
    );

    const updated = await tx.user.findUniqueOrThrow({
      where: { id: fromUserId },
      select: { credits: true },
    });
    return { balance: updated.credits };
  });
}

export async function adjustCreditsAdmin(
  userId: string,
  newBalance: number,
  adminReferenceId: string
): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { credits: true },
    });
    const delta = newBalance - user.credits;
    if (delta === 0) return user.credits;

    await applyCreditChange(
      tx,
      userId,
      delta,
      "admin_adjustment",
      adminReferenceId,
      `Admin adjustment to ${newBalance}`
    );

    const updated = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { credits: true },
    });
    return updated.credits;
  });
}
