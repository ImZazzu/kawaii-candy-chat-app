import { prisma } from "@kawaii/db";

export type BillingSubscriptionData = {
  userId: string;
  planSlug: string;
  stripeSubscriptionId: string;
  status: string;
  source?: string;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  pendingPlanSlug?: string | null;
  stripeScheduleId?: string | null;
  paymentFailedAt?: Date | null;
};

export function getUserWithBilling(userId: string) {
  return prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: { billingSubscription: true },
  });
}

export function setStripeCustomerId(userId: string, stripeCustomerId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { stripeCustomerId },
  });
}

export function upsertBillingSubscription(data: BillingSubscriptionData) {
  const pendingPlanSlug = data.pendingPlanSlug ?? null;
  const stripeScheduleId = data.stripeScheduleId ?? null;
  const paymentFailedAt = data.paymentFailedAt ?? null;

  return prisma.billingSubscription.upsert({
    where: { userId: data.userId },
    create: {
      ...data,
      source: data.source ?? "stripe",
      pendingPlanSlug,
      stripeScheduleId,
      paymentFailedAt,
    },
    update: {
      planSlug: data.planSlug,
      stripeSubscriptionId: data.stripeSubscriptionId,
      status: data.status,
      source: data.source ?? "stripe",
      currentPeriodEnd: data.currentPeriodEnd,
      cancelAtPeriodEnd: data.cancelAtPeriodEnd,
      pendingPlanSlug,
      stripeScheduleId,
      paymentFailedAt,
    },
  });
}

export function updateBillingSubscriptionFields(
  userId: string,
  data: Partial<{
    planSlug: string;
    status: string;
    currentPeriodEnd: Date | null;
    cancelAtPeriodEnd: boolean;
    pendingPlanSlug: string | null;
    stripeScheduleId: string | null;
  }>
) {
  return prisma.billingSubscription.update({
    where: { userId },
    data,
  });
}

export function deleteBillingSubscription(userId: string) {
  return prisma.billingSubscription.deleteMany({ where: { userId } });
}

export function updateUserSubscriptionTier(userId: string, planSlug: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { subscriptionTier: planSlug },
  });
}

export function getPlanByStripePriceId(stripePriceId: string) {
  return prisma.subscriptionPlan.findUnique({ where: { stripePriceId } });
}

export async function isEventProcessed(eventId: string): Promise<boolean> {
  const existing = await prisma.processedStripeEvent.findUnique({ where: { id: eventId } });
  return Boolean(existing);
}

export async function recordEventProcessed(eventId: string, type: string): Promise<void> {
  await prisma.processedStripeEvent.create({ data: { id: eventId, type } });
}

export function getBillingSubscriptionByStripeId(stripeSubscriptionId: string) {
  return prisma.billingSubscription.findUnique({
    where: { stripeSubscriptionId },
    include: { user: true },
  });
}

export function getUserByStripeCustomerId(stripeCustomerId: string) {
  return prisma.user.findUnique({
    where: { stripeCustomerId },
    include: { billingSubscription: true },
  });
}

export function listActiveCreditPacks() {
  return prisma.creditTopUpPack.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { credits: "asc" }],
  });
}

export function getCreditPackBySlug(slug: string) {
  return prisma.creditTopUpPack.findUnique({ where: { slug } });
}
