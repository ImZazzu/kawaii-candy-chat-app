import { prisma } from "@kawaii/db";
import type { Prisma } from "@prisma/client";

export interface ListCreditTransactionsParams {
  q?: string;
  type?: string;
  page?: number;
  limit?: number;
}

export async function listCreditTransactions(params: ListCreditTransactionsParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 25));
  const skip = (page - 1) * limit;

  const where: Prisma.CreditTransactionWhereInput = {};
  if (params.type && params.type !== "all") where.type = params.type;
  if (params.q?.trim()) {
    where.user = {
      OR: [
        { email: { contains: params.q.trim(), mode: "insensitive" } },
        { name: { contains: params.q.trim(), mode: "insensitive" } },
      ],
    };
  }

  const [transactions, total] = await Promise.all([
    prisma.creditTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        user: { select: { id: true, email: true, name: true } },
      },
    }),
    prisma.creditTransaction.count({ where }),
  ]);

  return { transactions, total, page, limit };
}
