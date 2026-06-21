import { prisma } from "@/lib/db";

export function listUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      subscriptionTier: true,
      credits: true,
      createdAt: true,
      _count: {
        select: {
          bots: true,
          conversations: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export function updateUser(
  id: string,
  data: {
    role?: string;
    subscriptionTier?: string;
    credits?: number;
  }
) {
  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      subscriptionTier: true,
      credits: true,
      createdAt: true,
      _count: {
        select: {
          bots: true,
          conversations: true,
        },
      },
    },
  });
}
