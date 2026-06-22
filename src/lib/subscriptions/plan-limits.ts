import { prisma } from "@/lib/db";
import { MAX_CONTEXT_MESSAGES_CAP } from "@/lib/chat/history-window";
import { getDefaultPlanSlug } from "@/lib/subscriptions/plans";

function clampContextLimit(value: number): number {
  return Math.min(Math.max(1, value), MAX_CONTEXT_MESSAGES_CAP);
}

export async function getMaxContextMessagesForTier(tierSlug: string): Promise<number> {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { slug: tierSlug } });

  if (plan?.isActive) {
    return clampContextLimit(plan.maxContextMessages);
  }

  const defaultSlug = await getDefaultPlanSlug();
  const defaultPlan = await prisma.subscriptionPlan.findUnique({ where: { slug: defaultSlug } });

  if (defaultPlan) {
    return clampContextLimit(defaultPlan.maxContextMessages);
  }

  return 40;
}
