import { prisma } from "@kawaii/db";

const DEFAULT_PLANS = [
  {
    slug: "free",
    name: "Free",
    description: "Access to free-tier AI models. Default plan for new users.",
    level: 0,
    isDefault: true,
    sortOrder: 0,
    maxContextTokens: 3000,
    maxMessagesPerDay: 50,
    featureBullets: [] as string[],
  },
  {
    slug: "pro",
    name: "Pro",
    description: "Access to pro and free-tier models.",
    level: 1,
    isDefault: false,
    sortOrder: 1,
    maxContextTokens: 12000,
    maxMessagesPerDay: 0,
    featureBullets: [] as string[],
    priceCents: 999,
    billingInterval: "month",
  },
  {
    slug: "premium",
    name: "Premium",
    description: "Access to all AI models.",
    level: 2,
    isDefault: false,
    sortOrder: 2,
    maxContextTokens: 30000,
    maxMessagesPerDay: 0,
    featureBullets: [] as string[],
    priceCents: 1999,
    billingInterval: "month",
  },
] as const;

function looksLikeDuplicatedFreeName(name: string): boolean {
  return (name.toLowerCase().match(/free/g)?.length ?? 0) >= 2;
}

export async function ensureDefaultPlans() {
  for (const plan of DEFAULT_PLANS) {
    await prisma.subscriptionPlan.upsert({
      where: { slug: plan.slug },
      create: plan,
      // Never overwrite admin-edited fields (name, description, pricing, etc.)
      update: {},
    });
  }

  const freePlan = await prisma.subscriptionPlan.findUnique({ where: { slug: "free" } });
  if (freePlan && looksLikeDuplicatedFreeName(freePlan.name)) {
    await prisma.subscriptionPlan.update({
      where: { slug: "free" },
      data: { name: "Free" },
    });
  }

  const defaultPlan = await prisma.subscriptionPlan.findFirst({ where: { isDefault: true } });
  if (!defaultPlan) {
    await prisma.subscriptionPlan.updateMany({ data: { isDefault: false } });
    await prisma.subscriptionPlan.update({ where: { slug: "free" }, data: { isDefault: true } });
  }
}

export async function listActivePlans() {
  await ensureDefaultPlans();
  return prisma.subscriptionPlan.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { level: "asc" }],
  });
}

export async function listAllPlans() {
  await ensureDefaultPlans();
  return prisma.subscriptionPlan.findMany({
    orderBy: [{ sortOrder: "asc" }, { level: "asc" }],
  });
}

export async function getDefaultPlanSlug() {
  await ensureDefaultPlans();
  const plan = await prisma.subscriptionPlan.findFirst({
    where: { isDefault: true, isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return plan?.slug ?? "free";
}

export async function getAccessibleTierSlugs(userTierSlug: string) {
  await ensureDefaultPlans();
  const userPlan = await prisma.subscriptionPlan.findUnique({ where: { slug: userTierSlug } });
  const level = userPlan?.isActive ? userPlan.level : 0;

  const plans = await prisma.subscriptionPlan.findMany({
    where: { isActive: true, level: { lte: level } },
    select: { slug: true },
  });

  if (!plans.length) return [await getDefaultPlanSlug()];
  return plans.map((p) => p.slug);
}

export async function normalizeUserTier(tier: string) {
  await ensureDefaultPlans();
  const plan = await prisma.subscriptionPlan.findUnique({ where: { slug: tier } });
  if (plan?.isActive) return plan.slug;
  return getDefaultPlanSlug();
}

export async function getActivePlanSlugs() {
  const plans = await listActivePlans();
  return plans.map((p) => p.slug);
}
