import { prisma } from "@kawaii/db";
import { getDefaultPlanSlug } from "./plans";
import {
  getDefaultMemoryConfigForLevel,
  planRowToMemoryConfig,
  type PlanMemoryConfig,
} from "./plan-memory-core";

export * from "./plan-memory-core";

export async function getPlanMemoryConfig(tierSlug: string): Promise<PlanMemoryConfig> {
  const plan = await prisma.subscriptionPlan.findUnique({ where: { slug: tierSlug } });
  if (plan?.isActive) return planRowToMemoryConfig(plan);

  const defaultSlug = await getDefaultPlanSlug();
  const defaultPlan = await prisma.subscriptionPlan.findUnique({ where: { slug: defaultSlug } });
  if (defaultPlan) return planRowToMemoryConfig(defaultPlan);

  return getDefaultMemoryConfigForLevel(0);
}
