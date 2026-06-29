import { prisma } from "@kawaii/db";
import type { Prisma } from "@prisma/client";

export function listBillingSubscriptions() {
  return prisma.billingSubscription.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      user: {
        select: { id: true, email: true, name: true, stripeCustomerId: true },
      },
    },
  });
}
