import { formatPlanPrice } from "../billing/format-plan-price";
import { listActivePlans } from "../subscriptions/plans";

export interface PlanMarketingInput {
  slug: string;
  name?: string;
  level: number;
  maxContextTokens: number;
  maxMessagesPerDay: number;
}

export interface MarketingPlanContext {
  freePlan: PlanMarketingInput;
  proPlan: PlanMarketingInput | null;
  premiumPlan: PlanMarketingInput | null;
  freeDailyChats: string;
  freeDailyChatsShort: string;
  proPrice: string;
  premiumPrice: string;
  proMemoryMultiplier: string | null;
  premiumMemoryMultiplier: string | null;
  proMemoryLabel: string;
  premiumMemoryLabel: string;
  proMemoryShort: string;
  maxMemorySummary: string;
  communityDiscovery: string;
  memoryTooltip: string;
}

function formatMultiplier(baseline: number, value: number): string | null {
  if (value <= baseline) return null;
  const mult = value / baseline;
  const rounded =
    mult >= 10 ? Math.round(mult * 10) / 10 : Math.round(mult * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text}x longer memory`;
}

function formatMultiplierShort(baseline: number, value: number, planName: string): string {
  const mult = formatMultiplier(baseline, value);
  if (!mult) return "Standard memory";
  return `${mult.replace(" memory", "")} on ${planName}`;
}

export function formatMemoryBenefit(
  maxContextTokens: number,
  baselineTokens: number
): string {
  if (maxContextTokens <= baselineTokens) {
    return "Standard memory";
  }
  return formatMultiplier(baselineTokens, maxContextTokens) ?? "Longer memory";
}

export function formatMemoryMultiplier(
  maxContextTokens: number,
  baselineTokens: number
): string | null {
  if (maxContextTokens <= baselineTokens) return null;
  return formatMultiplier(baselineTokens, maxContextTokens);
}

function formatDailyChats(maxMessagesPerDay: number): string {
  if (maxMessagesPerDay <= 0) {
    return "Unlimited chats";
  }
  return `${maxMessagesPerDay.toLocaleString()} chats per day`;
}

function formatDailyChatsShort(maxMessagesPerDay: number): string {
  if (maxMessagesPerDay <= 0) {
    return "Unlimited";
  }
  return `${maxMessagesPerDay.toLocaleString()} per day`;
}

function modelBullets(level: number): string[] {
  if (level >= 2) {
    return ["All AI models unlocked"];
  }
  if (level >= 1) {
    return ["Pro AI models"];
  }
  return ["Free-tier AI models"];
}

export function getPlanMarketingBullets(
  plan: PlanMarketingInput,
  baselineTokens: number
): string[] {
  const bullets: string[] = [
    formatDailyChats(plan.maxMessagesPerDay),
    formatMemoryBenefit(plan.maxContextTokens, baselineTokens),
  ];
  bullets.push(...modelBullets(plan.level));

  if (plan.slug === "pro") {
    bullets.push("Best value for daily roleplay");
  }
  if (plan.slug === "premium") {
    bullets.push("Best for epic long-form stories");
  }
  if (plan.slug === "free" || plan.level === 0) {
    bullets.push("No credit card required");
  }

  return bullets;
}

export async function getMarketingPlanContext(): Promise<MarketingPlanContext> {
  const plans = await listActivePlans();
  const freePlan =
    plans.find((p) => p.isDefault) ?? plans.find((p) => p.level === 0) ?? plans[0];
  const proPlan = plans.find((p) => p.slug === "pro") ?? plans.find((p) => p.level === 1) ?? null;
  const premiumPlan =
    plans.find((p) => p.slug === "premium") ?? plans.find((p) => p.level === 2) ?? null;

  const freeInput: PlanMarketingInput = {
    slug: freePlan.slug,
    name: freePlan.name,
    level: freePlan.level,
    maxContextTokens: freePlan.maxContextTokens,
    maxMessagesPerDay: freePlan.maxMessagesPerDay,
  };

  const baselineTokens = freePlan.maxContextTokens;
  const proMemoryMultiplier = proPlan
    ? formatMemoryMultiplier(proPlan.maxContextTokens, baselineTokens)
    : null;
  const premiumMemoryMultiplier = premiumPlan
    ? formatMemoryMultiplier(premiumPlan.maxContextTokens, baselineTokens)
    : null;

  const proMemoryShort = proPlan
    ? formatMultiplierShort(baselineTokens, proPlan.maxContextTokens, proPlan.name)
    : "Longer memory on Pro";

  const maxMemorySummary = premiumMemoryMultiplier
    ? `Up to ${premiumMemoryMultiplier.replace(" memory", "")}`
    : proMemoryMultiplier
      ? `Up to ${proMemoryMultiplier.replace(" memory", "")}`
      : "Longer memory on paid plans";

  return {
    freePlan: freeInput,
    proPlan: proPlan
      ? {
          slug: proPlan.slug,
          name: proPlan.name,
          level: proPlan.level,
          maxContextTokens: proPlan.maxContextTokens,
          maxMessagesPerDay: proPlan.maxMessagesPerDay,
        }
      : null,
    premiumPlan: premiumPlan
      ? {
          slug: premiumPlan.slug,
          name: premiumPlan.name,
          level: premiumPlan.level,
          maxContextTokens: premiumPlan.maxContextTokens,
          maxMessagesPerDay: premiumPlan.maxMessagesPerDay,
        }
      : null,
    freeDailyChats: formatDailyChats(freePlan.maxMessagesPerDay),
    freeDailyChatsShort: formatDailyChatsShort(freePlan.maxMessagesPerDay),
    proPrice: proPlan
      ? formatPlanPrice(proPlan.priceCents, proPlan.billingInterval)
      : "Paid plan",
    premiumPrice: premiumPlan
      ? formatPlanPrice(premiumPlan.priceCents, premiumPlan.billingInterval)
      : "Premium plan",
    proMemoryMultiplier,
    premiumMemoryMultiplier,
    proMemoryLabel: proMemoryMultiplier ?? "longer memory",
    premiumMemoryLabel: premiumMemoryMultiplier ?? "maximum memory",
    proMemoryShort,
    maxMemorySummary,
    communityDiscovery: "Browse by tags, likes, and tips",
    memoryTooltip:
      "How much of your conversation the character can remember. Higher means longer roleplays without repeats.",
  };
}
