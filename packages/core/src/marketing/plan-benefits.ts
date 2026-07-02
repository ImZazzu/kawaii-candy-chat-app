import { formatPlanPrice } from "../billing/format-plan-price";
import { listActivePlans } from "../subscriptions/plans";
import {
  formatMemoryMultiplier,
  type PlanMarketingInput,
} from "./plan-benefits-core";

export type { PlanMarketingInput } from "./plan-benefits-core";
export {
  formatMemoryBenefit,
  formatMemoryMultiplier,
  getPlanMarketingBullets,
  resolvePlanDisplayBullets,
} from "./plan-benefits-core";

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

function formatMultiplierShort(baseline: number, value: number, planName: string): string {
  const mult = formatMemoryMultiplier(value, baseline);
  if (!mult) return "Standard memory";
  return `${mult.replace(" memory", "")} on ${planName}`;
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
    memoryBudgetTokens: freePlan.memoryBudgetTokens,
    memoryDepthName: freePlan.memoryDepthName,
    memoryDepthDescription: freePlan.memoryDepthDescription,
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
          memoryBudgetTokens: proPlan.memoryBudgetTokens,
          memoryDepthName: proPlan.memoryDepthName,
          memoryDepthDescription: proPlan.memoryDepthDescription,
          maxMessagesPerDay: proPlan.maxMessagesPerDay,
        }
      : null,
    premiumPlan: premiumPlan
      ? {
          slug: premiumPlan.slug,
          name: premiumPlan.name,
          level: premiumPlan.level,
          maxContextTokens: premiumPlan.maxContextTokens,
          memoryBudgetTokens: premiumPlan.memoryBudgetTokens,
          memoryDepthName: premiumPlan.memoryDepthName,
          memoryDepthDescription: premiumPlan.memoryDepthDescription,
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
