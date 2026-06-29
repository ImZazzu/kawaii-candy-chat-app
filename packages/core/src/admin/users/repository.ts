import { prisma } from "@kawaii/db";
import type { Prisma } from "@prisma/client";

export interface ListUsersParams {
  q?: string;
  role?: string;
  plan?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

const userSelect = {
  id: true,
  email: true,
  name: true,
  handle: true,
  role: true,
  subscriptionTier: true,
  credits: true,
  emailVerified: true,
  nsfwEnabled: true,
  createdAt: true,
  _count: {
    select: {
      characters: true,
      conversations: true,
    },
  },
} as const;

function buildWhere(params: ListUsersParams): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = {};
  if (params.role && params.role !== "all") where.role = params.role;
  if (params.plan && params.plan !== "all") where.subscriptionTier = params.plan;
  if (params.q?.trim()) {
    const q = params.q.trim();
    where.OR = [
      { email: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
      { handle: { contains: q, mode: "insensitive" } },
    ];
  }
  return where;
}

function buildOrderBy(sort?: string): Prisma.UserOrderByWithRelationInput {
  switch (sort) {
    case "credits_desc":
      return { credits: "desc" };
    case "name_asc":
      return { name: "asc" };
    case "createdAt_asc":
      return { createdAt: "asc" };
    default:
      return { createdAt: "desc" };
  }
}

export async function listUsers(params: ListUsersParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 25));
  const skip = (page - 1) * limit;
  const where = buildWhere(params);

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: userSelect,
      orderBy: buildOrderBy(params.sort),
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, limit };
}

export function listUsersLegacy() {
  return prisma.user.findMany({
    select: userSelect,
    orderBy: { createdAt: "desc" },
  });
}

export function getUserDetail(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      ...userSelect,
      age: true,
      stripeCustomerId: true,
      updatedAt: true,
      characters: {
        select: { id: true, name: true, visibility: true, isFeatured: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      creditTransactions: {
        orderBy: { createdAt: "desc" },
        take: 15,
        select: {
          id: true,
          amount: true,
          type: true,
          description: true,
          createdAt: true,
        },
      },
      billingSubscription: {
        select: {
          status: true,
          planSlug: true,
          stripeSubscriptionId: true,
          currentPeriodEnd: true,
          cancelAtPeriodEnd: true,
        },
      },
    },
  });
}

export function updateUser(
  id: string,
  data: {
    role?: string;
    subscriptionTier?: string;
    credits?: number;
    emailVerified?: Date | null;
    nsfwEnabled?: boolean;
  }
) {
  return prisma.user.update({
    where: { id },
    data,
    select: userSelect,
  });
}

export function getUserById(id: string) {
  return prisma.user.findUnique({ where: { id }, select: userSelect });
}
