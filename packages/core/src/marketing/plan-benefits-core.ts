export interface PlanMarketingInput {
  slug: string;
  name?: string;
  level: number;
  maxContextTokens: number;
  memoryBudgetTokens?: number;
  memoryDepthName?: string | null;
  memoryDepthDescription?: string | null;
  maxMessagesPerDay: number;
  featureBullets?: string[];
}

function formatMultiplier(baseline: number, value: number): string | null {
  if (value <= baseline) return null;
  const mult = value / baseline;
  const rounded =
    mult >= 10 ? Math.round(mult * 10) / 10 : Math.round(mult * 10) / 10;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${text}x longer memory`;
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

function modelBullets(level: number): string[] {
  if (level >= 2) {
    return ["All AI models unlocked"];
  }
  if (level >= 1) {
    return ["Pro AI models"];
  }
  return ["Free-tier AI models"];
}

function memoryDepthBullet(plan: PlanMarketingInput, baselineTokens: number): string {
  if (plan.memoryDepthName?.trim()) {
    return plan.memoryDepthDescription?.trim()
      ? `${plan.memoryDepthName} — ${plan.memoryDepthDescription}`
      : plan.memoryDepthName;
  }
  const envelope = plan.memoryBudgetTokens ?? plan.maxContextTokens;
  return formatMemoryBenefit(envelope, baselineTokens);
}

export function getPlanMarketingBullets(
  plan: PlanMarketingInput,
  baselineTokens: number
): string[] {
  const bullets: string[] = [
    formatDailyChats(plan.maxMessagesPerDay),
    memoryDepthBullet(plan, baselineTokens),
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

export function resolvePlanDisplayBullets(
  plan: PlanMarketingInput,
  baselineTokens: number
): string[] {
  const customBullets = plan.featureBullets?.map((bullet) => bullet.trim()).filter(Boolean);
  if (customBullets?.length) {
    return customBullets;
  }
  return getPlanMarketingBullets(plan, baselineTokens);
}
