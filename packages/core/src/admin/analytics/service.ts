import { prisma } from "@kawaii/db";
import { getActiveProviderConfig } from "../provider-config/repository";

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

export async function getAdminAnalytics() {
  const since7d = daysAgo(7);
  const since30d = daysAgo(30);

  const [
    totalUsers,
    users7d,
    users30d,
    adminCount,
    unverifiedCount,
    totalCharacters,
    publicCharacters,
    privateCharacters,
    totalConversations,
    totalMessages,
    activeSubscriptions,
    creditsSum,
    creditActivity,
    recentSignups,
    providerConfig,
    plans,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: since7d } } }),
    prisma.user.count({ where: { createdAt: { gte: since30d } } }),
    prisma.user.count({ where: { role: "admin" } }),
    prisma.user.count({ where: { emailVerified: null } }),
    prisma.character.count(),
    prisma.character.count({ where: { visibility: "public" } }),
    prisma.character.count({ where: { visibility: { in: ["private", "unlisted"] } } }),
    prisma.conversation.count(),
    prisma.message.count(),
    prisma.billingSubscription.count({
      where: { status: { in: ["active", "trialing"] } },
    }),
    prisma.user.aggregate({ _sum: { credits: true } }),
    prisma.creditTransaction.groupBy({
      by: ["type"],
      where: { createdAt: { gte: since7d } },
      _sum: { amount: true },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, email: true, name: true, createdAt: true },
    }),
    getActiveProviderConfig("openrouter"),
    prisma.subscriptionPlan.findMany({
      where: { isActive: true },
      select: { slug: true, priceCents: true },
    }),
  ]);

  const planPriceMap = new Map(plans.map((p) => [p.slug, p.priceCents ?? 0]));
  const subs = await prisma.billingSubscription.findMany({
    where: { status: { in: ["active", "trialing"] } },
    select: { planSlug: true },
  });
  const estimatedMrrCents = subs.reduce(
    (sum, s) => sum + (planPriceMap.get(s.planSlug) ?? 0),
    0
  );

  const creditByType = Object.fromEntries(
    creditActivity.map((row) => [row.type, row._sum.amount ?? 0])
  );

  return {
    people: {
      totalUsers,
      users7d,
      users30d,
      adminCount,
      unverifiedCount,
    },
    content: {
      totalCharacters,
      publicCharacters,
      privateCharacters,
      totalConversations,
      totalMessages,
    },
    monetization: {
      activeSubscriptions,
      creditsInCirculation: creditsSum._sum.credits ?? 0,
      estimatedMrrCents,
      creditByType,
    },
    platform: {
      openRouterConfigured: !!providerConfig,
      stripeConfigured: !!process.env.STRIPE_SECRET_KEY,
    },
    recentSignups,
  };
}
