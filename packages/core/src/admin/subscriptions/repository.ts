import { prisma } from "@kawaii/db";
import { ensureDefaultPlans } from "../../subscriptions/plans";

export async function listPlansWithCounts() {
  await ensureDefaultPlans();
  const plans = await prisma.subscriptionPlan.findMany({
    orderBy: [{ sortOrder: "asc" }, { level: "asc" }],
  });

  const counts = await Promise.all(
    plans.map(async (plan) => {
      const [userCount, modelCount] = await Promise.all([
        prisma.user.count({ where: { subscriptionTier: plan.slug } }),
        prisma.aiModel.count({ where: { requiredTier: plan.slug } }),
      ]);
      return { planId: plan.id, userCount, modelCount };
    })
  );

  const countMap = new Map(counts.map((c) => [c.planId, c]));

  return plans.map((plan) => ({
    ...plan,
    userCount: countMap.get(plan.id)?.userCount ?? 0,
    modelCount: countMap.get(plan.id)?.modelCount ?? 0,
  }));
}

export function createPlan(data: {
  slug: string;
  name: string;
  description?: string;
  level: number;
  priceCents?: number | null;
  billingInterval?: string | null;
  stripeProductId?: string | null;
  stripePriceId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
  maxContextTokens?: number;
  maxMessagesPerDay?: number;
  featureBullets?: string[];
  creditsIncluded?: number;
}) {
  return prisma.subscriptionPlan.create({
    data: { ...data, isDefault: false },
  });
}

export function updatePlan(
  id: string,
  data: Partial<{
    name: string;
    description: string | null;
    level: number;
    priceCents: number | null;
    billingInterval: string | null;
    stripeProductId: string | null;
    stripePriceId: string | null;
    isActive: boolean;
    sortOrder: number;
    maxContextTokens: number;
    maxMessagesPerDay: number;
    featureBullets: string[];
    creditsIncluded: number;
  }>
) {
  return prisma.subscriptionPlan.update({ where: { id }, data });
}

export async function setDefaultPlan(id: string) {
  await prisma.subscriptionPlan.updateMany({ data: { isDefault: false } });
  return prisma.subscriptionPlan.update({
    where: { id },
    data: { isDefault: true, isActive: true },
  });
}

export async function deletePlan(id: string) {
  const plan = await prisma.subscriptionPlan.findUniqueOrThrow({ where: { id } });
  if (plan.isDefault) throw new Error("Cannot delete the default plan");

  const [userCount, modelCount] = await Promise.all([
    prisma.user.count({ where: { subscriptionTier: plan.slug } }),
    prisma.aiModel.count({ where: { requiredTier: plan.slug } }),
  ]);

  if (userCount > 0) throw new Error("Cannot delete a plan that has users assigned");
  if (modelCount > 0) throw new Error("Cannot delete a plan that has models assigned");

  return prisma.subscriptionPlan.delete({ where: { id } });
}

export function getPlanBySlug(slug: string) {
  return prisma.subscriptionPlan.findUnique({ where: { slug } });
}
