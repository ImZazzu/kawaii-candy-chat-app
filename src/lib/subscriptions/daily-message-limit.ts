import { prisma } from "@/lib/db";
import { getDefaultPlanSlug } from "@/lib/subscriptions/plans";

export class DailyMessageLimitError extends Error {
  readonly code = "DAILY_LIMIT_REACHED" as const;

  constructor() {
    super("Daily message limit reached. Resets at midnight UTC.");
    this.name = "DailyMessageLimitError";
  }
}

export function startOfDayUtc(date = new Date()): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export async function getMaxMessagesPerDayForTier(tierSlug: string): Promise<number> {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { slug: tierSlug } });

  if (plan?.isActive) {
    return Math.max(0, plan.maxMessagesPerDay);
  }

  const defaultSlug = await getDefaultPlanSlug();
  const defaultPlan = await prisma.subscriptionPlan.findUnique({ where: { slug: defaultSlug } });

  return Math.max(0, defaultPlan?.maxMessagesPerDay ?? 0);
}

export async function countUserMessagesToday(userId: string, dayStart = startOfDayUtc()): Promise<number> {
  return prisma.message.count({
    where: {
      role: "user",
      createdAt: { gte: dayStart },
      conversation: { userId },
    },
  });
}

export async function assertWithinDailyLimit(userId: string, tierSlug: string): Promise<void> {
  const cap = await getMaxMessagesPerDayForTier(tierSlug);
  if (cap === 0) return;

  const sentToday = await countUserMessagesToday(userId);
  if (sentToday >= cap) {
    throw new DailyMessageLimitError();
  }
}
