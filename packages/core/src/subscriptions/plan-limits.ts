import { prisma } from "@kawaii/db";
import { MAX_CONTEXT_TOKENS_CAP } from "../chat/token-estimator";
import { getDefaultPlanSlug } from "./plans";
import { getPlanMemoryConfig, planRowToMemoryConfig } from "./plan-memory";

function clampContextLimit(value: number): number {
  return Math.min(Math.max(1, value), MAX_CONTEXT_TOKENS_CAP);
}

export async function getMaxContextTokensForTier(tierSlug: string): Promise<number> {
  const config = await getPlanMemoryConfig(tierSlug);
  return clampContextLimit(config.memoryBudgetTokens);
}

export async function getPlanLevelForTier(tierSlug: string): Promise<number> {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { slug: tierSlug } });
  if (plan?.isActive) return plan.level;
  return 0;
}

export async function getPlanRowForTier(tierSlug: string) {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { slug: tierSlug } });
  if (plan?.isActive) return plan;

  const defaultSlug = await getDefaultPlanSlug();
  return prisma.subscriptionPlan.findUnique({ where: { slug: defaultSlug } });
}

export { getPlanMemoryConfig, planRowToMemoryConfig };
