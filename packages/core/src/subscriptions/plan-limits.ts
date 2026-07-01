import { prisma } from "@kawaii/db";
import { MAX_CONTEXT_TOKENS_CAP } from "../chat/token-estimator";
import { getDefaultPlanSlug } from "./plans";

function clampContextLimit(value: number): number {
  return Math.min(Math.max(1, value), MAX_CONTEXT_TOKENS_CAP);
}

export async function getMaxContextTokensForTier(tierSlug: string): Promise<number> {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { slug: tierSlug } });

  if (plan?.isActive) {
    return clampContextLimit(plan.maxContextTokens);
  }

  const defaultSlug = await getDefaultPlanSlug();
  const defaultPlan = await prisma.subscriptionPlan.findUnique({ where: { slug: defaultSlug } });

  if (defaultPlan) {
    return clampContextLimit(defaultPlan.maxContextTokens);
  }

  return 6000;
}

export async function getPlanLevelForTier(tierSlug: string): Promise<number> {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { slug: tierSlug } });
  if (plan?.isActive) return plan.level;
  return 0;
}
