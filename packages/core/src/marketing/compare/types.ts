import type { FaqItem } from "../faq";

export type CompareCategory = "RP" | "Girlfriend" | "BYOK" | "Companion";

export type CompareIconKey =
  | "wallet"
  | "heart"
  | "sparkles"
  | "users"
  | "shield"
  | "zap"
  | "message"
  | "trending";

export type KawaiiDynamicField =
  | "freeDailyChats"
  | "freeDailyChatsUnlimitedOnPro"
  | "proPrice"
  | "premiumPrice"
  | "chatMemoryPro"
  | "chatMemoryMax"
  | "communityDiscovery"
  | "creatorEarnings"
  | "signup";

export interface CompareRow {
  feature: string;
  kawaii?: string;
  kawaiiDynamic?: KawaiiDynamicField;
  competitor: string;
  winner?: "kawaii" | "competitor" | "tie";
  tooltip?: string;
}

export interface WhySwitchItem {
  title: string;
  body: string;
  icon: CompareIconKey;
}

export interface ChoosePanel {
  competitorTitle: string;
  competitorBullets: string[];
  kawaiiTitle: string;
  kawaiiBullets: string[];
}

export interface CompetitorPricingTier {
  name: string;
  price: string;
  bullets: string[];
  highlighted?: boolean;
}

export interface ComparePage {
  slug: string;
  competitorName: string;
  category: CompareCategory;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  heroEyebrow: string;
  heroHeadline: string;
  heroSubhead: string;
  verdict: string;
  verdictDetail: string;
  hubVerdict: string;
  comparisonRows: CompareRow[];
  whySwitch: WhySwitchItem[];
  competitorPricing: CompetitorPricingTier[];
  pricingNote: string;
  creatorHeadline: string;
  creatorBody: string;
  choosePanel: ChoosePanel;
  faq: FaqItem[];
  relatedSlugs: string[];
}
