import type { ComparePage } from "./types";

export const polybuzz: ComparePage = {
  slug: "polybuzz",
  competitorName: "Polybuzz",
  category: "RP",
  metaTitle: "Kawaii Candy vs Polybuzz (2026): AI Roleplay Platform Comparison",
  metaDescription:
    "Compare Kawaii Candy vs Polybuzz for AI roleplay chat. Cheaper plans, real-money creator earnings, and tag-based community discovery.",
  keywords: ["polybuzz alternative", "polybuzz vs", "ai roleplay chat", "ai roleplay bot", "character chat alternative"],
  heroEyebrow: "Polybuzz alternative",
  heroHeadline: "Kawaii Candy vs Polybuzz",
  heroSubhead:
    "Polybuzz is another AI character chat entrant with roleplay features, but Kawaii Candy undercuts on pricing and pays creators real money when fans support their characters.",
  verdict: "Kawaii Candy wins on creator payouts and transparent pricing. Polybuzz is still finding its niche.",
  verdictDetail:
    "Both platforms target AI roleplay audiences. Kawaii Candy differentiates with a creator program that pays real money, flat {{proPrice}} Pro pricing, and tag-based community discovery.",
  hubVerdict: "Cheaper Pro + real creator payouts",
  comparisonRows: [
    { feature: "Free daily chats", kawaiiDynamic: "freeDailyChats", competitor: "Limited free tier", winner: "kawaii" },
    { feature: "Pro price", kawaiiDynamic: "proPrice", competitor: "~$10-15/mo", winner: "kawaii" },
    { feature: "Chat memory", kawaiiDynamic: "chatMemoryMax", competitor: "Varies by plan", winner: "kawaii", tooltip: "MEMORY_TOOLTIP" },
    { feature: "Creator earnings", kawaiiDynamic: "creatorEarnings", competitor: "Limited / none", winner: "kawaii" },
    { feature: "Character creation", kawaii: "Full creator tools", competitor: "Character creation", winner: "tie" },
    { feature: "Community discovery", kawaiiDynamic: "communityDiscovery", competitor: "Browse characters", winner: "kawaii" },
    { feature: "Mature roleplay", kawaii: "Optional (18+)", competitor: "Varies", winner: "tie" },
    { feature: "AI girlfriend RP", kawaii: "Yes", competitor: "Yes", winner: "tie" },
    { feature: "Pricing transparency", kawaii: "Flat tiers", competitor: "Tiered plans", winner: "kawaii" },
    { feature: "Signup", kawaiiDynamic: "signup", competitor: "Free signup", winner: "tie" },
  ],
  whySwitch: [
    { icon: "wallet", title: "Clear, cheap upgrades", body: "Pro at {{proPrice}} with unlimited chats and {{proMemoryLabel}}. No guessing which tier unlocks what you need." },
    { icon: "trending", title: "Real creator income", body: "Publish characters fans love and earn real money, not just platform clout." },
    { icon: "users", title: "Built for community", body: "Tag filters, likes, comments, and tip leaderboards help creators grow." },
    { icon: "message", title: "Roleplay-first design", body: "Example dialogues, personality depth, and memory built for story, not generic chat." },
  ],
  competitorPricing: [
    { name: "Free", price: "$0", bullets: ["Limited access", "Basic characters", "Restricted memory"] },
    { name: "Paid", price: "~$10-15/mo", bullets: ["More messages", "Better features", "No cash creator payouts"], highlighted: true },
  ],
  pricingNote: "Polybuzz pricing varies by tier and region. Kawaii Candy keeps it simple: Free, {{proPrice}} Pro, {{premiumPrice}} Premium.",
  creatorHeadline: "Polybuzz hosts characters. Kawaii Candy pays for them.",
  creatorBody:
    "If you're investing time building AI characters, pick the platform that shares revenue. Kawaii Candy's creator program pays real money when fans tip your public bots, turning roleplay creativity into income.",
  choosePanel: {
    competitorTitle: "Choose Polybuzz if…",
    competitorBullets: [
      "You already have characters and friends on Polybuzz",
      "Their specific feature set fits your workflow today",
      "You're not focused on earning from character creation",
    ],
    kawaiiTitle: "Choose Kawaii Candy if…",
    kawaiiBullets: [
      "You want the cheapest clear upgrade at {{proPrice}}",
      "You want to earn real money as a character creator",
      "You want tag-based discovery with likes, comments, and fan tips",
      "You're exploring AI roleplay platforms and want the best creator deal",
    ],
  },
  faq: [
    { question: "Is Kawaii Candy a Polybuzz alternative?", answer: "Yes. Both offer AI character chat and roleplay. Kawaii Candy adds real-money creator payouts and competitive {{proPrice}} Pro pricing." },
    { question: "Which is cheaper?", answer: "Kawaii Candy Pro is {{proPrice}} with unlimited chats and {{proMemoryLabel}}. Polybuzz paid tiers are typically $10-15/month." },
    { question: "Can I earn money creating characters?", answer: "On Kawaii Candy, yes. Fans tip your public characters and you earn real money. Polybuzz does not offer comparable creator cash payouts." },
    { question: "Is Kawaii Candy good for AI roleplay?", answer: "Yes. Kawaii Candy is built for AI roleplay chat with deep character prompts, tag discovery, and {{maxMemorySummary}} on Premium." },
    { question: "Does Kawaii Candy support AI girlfriend chat?", answer: "Yes. Create or discover companion-style characters for romance and relationship roleplay." },
    { question: "Is Kawaii Candy free to start?", answer: "Yes. {{freeDailyChats}} on the free plan with no credit card required." },
  ],
  relatedSlugs: ["character-ai", "spicychat", "replika"],
};
