import type { MarketingPlanContext } from "../plan-benefits";
import type { ComparePage, CompareRow, KawaiiDynamicField } from "./types";

function resolveKawaiiField(field: KawaiiDynamicField, ctx: MarketingPlanContext): string {
  switch (field) {
    case "freeDailyChats":
      return ctx.freeDailyChatsShort;
    case "freeDailyChatsUnlimitedOnPro":
      return `${ctx.freeDailyChatsShort} free · Unlimited on Pro`;
    case "proPrice":
      return ctx.proPrice;
    case "premiumPrice":
      return ctx.premiumPrice;
    case "chatMemoryPro":
      return ctx.proMemoryShort;
    case "chatMemoryMax":
      return ctx.maxMemorySummary;
    case "communityDiscovery":
      return ctx.communityDiscovery;
    case "creatorEarnings":
      return "Earn real money from fans";
    case "signup":
      return "Free, no card";
  }
}

function resolveRow(row: CompareRow, ctx: MarketingPlanContext): CompareRow {
  const kawaii = row.kawaiiDynamic
    ? resolveKawaiiField(row.kawaiiDynamic, ctx)
    : row.kawaii ?? "";

  return {
    ...row,
    kawaii,
    tooltip:
      row.feature === "Chat memory" || row.tooltip === "MEMORY_TOOLTIP"
        ? ctx.memoryTooltip
        : row.tooltip,
  };
}

function interpolate(text: string, ctx: MarketingPlanContext): string {
  return text
    .replaceAll("{{freeDailyChats}}", ctx.freeDailyChats)
    .replaceAll("{{freeDailyChatsShort}}", ctx.freeDailyChatsShort)
    .replaceAll("{{proPrice}}", ctx.proPrice)
    .replaceAll("{{premiumPrice}}", ctx.premiumPrice)
    .replaceAll("{{proMemoryMultiplier}}", ctx.proMemoryLabel)
    .replaceAll("{{premiumMemoryMultiplier}}", ctx.premiumMemoryLabel)
    .replaceAll("{{proMemoryShort}}", ctx.proMemoryShort)
    .replaceAll("{{maxMemorySummary}}", ctx.maxMemorySummary)
    .replaceAll("{{communityDiscovery}}", ctx.communityDiscovery);
}

function interpolateList(items: string[], ctx: MarketingPlanContext): string[] {
  return items.map((item) => interpolate(item, ctx));
}

export function resolveComparePage(page: ComparePage, ctx: MarketingPlanContext): ComparePage {
  return {
    ...page,
    heroSubhead: interpolate(page.heroSubhead, ctx),
    verdict: interpolate(page.verdict, ctx),
    verdictDetail: interpolate(page.verdictDetail, ctx),
    hubVerdict: interpolate(page.hubVerdict, ctx),
    pricingNote: interpolate(page.pricingNote, ctx),
    creatorHeadline: interpolate(page.creatorHeadline, ctx),
    creatorBody: interpolate(page.creatorBody, ctx),
    comparisonRows: page.comparisonRows.map((row) => resolveRow(row, ctx)),
    whySwitch: page.whySwitch.map((item) => ({
      ...item,
      body: interpolate(item.body, ctx),
    })),
    choosePanel: {
      competitorTitle: page.choosePanel.competitorTitle,
      kawaiiTitle: page.choosePanel.kawaiiTitle,
      competitorBullets: interpolateList(page.choosePanel.competitorBullets, ctx),
      kawaiiBullets: interpolateList(page.choosePanel.kawaiiBullets, ctx),
    },
    faq: page.faq.map((item) => ({
      question: interpolate(item.question, ctx),
      answer: interpolate(item.answer, ctx),
    })),
  };
}
