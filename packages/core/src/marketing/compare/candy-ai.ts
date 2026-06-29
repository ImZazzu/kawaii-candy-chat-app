import type { ComparePage } from "./types";

export const candyAi: ComparePage = {
  slug: "candy-ai",
  competitorName: "Candy.ai",
  category: "Girlfriend",
  metaTitle: "Kawaii Candy vs Candy.ai (2026): Not the Same AI Roleplay Comparison",
  metaDescription:
    "Kawaii Candy is NOT Candy.ai. Compare AI girlfriend chat, pricing, and creator earnings. Flat Pro pricing with no token traps.",
  keywords: [
    "kawaii candy vs candy ai",
    "candy ai alternative",
    "ai girlfriend chat",
    "ai girlfriend free",
    "kawaii candy ai",
  ],
  heroEyebrow: "Not the same Candy",
  heroHeadline: "Kawaii Candy vs Candy.ai",
  heroSubhead:
    "Searching for Candy? Kawaii Candy (kawaiicandy.ai) is a community AI roleplay platform, not Candy.ai the AI girlfriend app. We offer flat pricing, tag-based discovery, and real-money creator payouts without token upsells.",
  verdict: "Kawaii Candy wins on flat pricing, community roleplay, and creator earnings. Candy.ai wins on AI girlfriend polish.",
  verdictDetail:
    "Candy.ai is built around custom AI girlfriends with image generation and voice, but hidden token costs add up fast. Kawaii Candy is built for character roleplay, tag discovery, and creators who earn real money at {{proPrice}} flat.",
  hubVerdict: "Flat {{proPrice}} pricing, not Candy.ai token traps",
  comparisonRows: [
    { feature: "What it is", kawaii: "Community AI roleplay platform", competitor: "AI girlfriend companion app", winner: "tie" },
    { feature: "Starting price", kawaii: "Free", competitor: "Free (limited)", winner: "tie" },
    { feature: "Paid entry price", kawaiiDynamic: "proPrice", competitor: "~$13/mo + tokens", winner: "kawaii" },
    { feature: "Hidden costs", kawaii: "None, flat plans", competitor: "Token bundles for images/voice", winner: "kawaii" },
    { feature: "Daily chats (free)", kawaiiDynamic: "freeDailyChats", competitor: "Very limited", winner: "kawaii" },
    { feature: "Chat memory", kawaiiDynamic: "chatMemoryMax", competitor: "Short on free", winner: "kawaii", tooltip: "MEMORY_TOOLTIP" },
    { feature: "AI girlfriend focus", kawaii: "Multi-character RP", competitor: "Single companion focus", winner: "tie" },
    { feature: "Image generation", kawaii: "Character avatars", competitor: "Heavy image + video focus", winner: "competitor" },
    { feature: "Creator earnings", kawaiiDynamic: "creatorEarnings", competitor: "No creator program", winner: "kawaii" },
    { feature: "Community discovery", kawaiiDynamic: "communityDiscovery", competitor: "Premade girlfriends only", winner: "kawaii" },
    { feature: "Mature roleplay", kawaii: "Optional (18+)", competitor: "Premium NSFW unlock", winner: "tie" },
  ],
  whySwitch: [
    { icon: "wallet", title: "No token traps", body: "Candy.ai's $13/month is just the start. Images and voice burn through tokens fast. Kawaii Candy Pro is {{proPrice}} flat with unlimited chats and {{proMemoryLabel}}." },
    { icon: "users", title: "Community, not just one girlfriend", body: "Chat hundreds of creator-made characters by tag, or build your own and earn when fans tip you." },
    { icon: "trending", title: "Earn as a creator", body: "Candy.ai has no creator economy. On Kawaii Candy, popular characters earn real money from fan tips." },
    { icon: "message", title: "Built for roleplay", body: "Deep personality prompts, example dialogues, and long story arcs, not just companion small talk." },
  ],
  competitorPricing: [
    { name: "Free", price: "$0", bullets: ["Limited chats", "Blurred images", "Short memory"] },
    { name: "Premium", price: "~$13/mo", bullets: ["Unlimited text", "100 tokens/mo included", "Extra tokens cost more"], highlighted: true },
    { name: "Real cost", price: "$25-60+/mo", bullets: ["Active users buy token bundles", "Images and voice eat tokens fast"] },
  ],
  pricingNote: "Candy.ai looks cheap on annual billing but token add-ons are where real spend hides. Kawaii Candy has no token economy. What you see is what you pay.",
  creatorHeadline: "Candy.ai has no creator program. Kawaii Candy pays you.",
  creatorBody:
    "If you build compelling AI characters, you shouldn't need a separate girlfriend app to monetize them. Kawaii Candy lets you publish public characters, grow an audience with likes and chats, and earn real money when fans tip your best work.",
  choosePanel: {
    competitorTitle: "Choose Candy.ai if…",
    competitorBullets: [
      "You want a polished AI girlfriend with image generation and voice calls",
      "You prefer one custom companion over browsing a community library",
      "You're okay paying extra for token-based images and media",
      "You don't want to create or discover community characters",
    ],
    kawaiiTitle: "Choose Kawaii Candy if…",
    kawaiiBullets: [
      "You searched Kawaii Candy or kawaiicandy.ai and want the roleplay platform",
      "You want flat {{proPrice}} pricing without token surprise bills",
      "You're a creator who wants to earn real money from characters",
      "You want multi-character AI roleplay with tag-based discovery",
    ],
  },
  faq: [
    { question: "Is Kawaii Candy the same as Candy.ai?", answer: "No. Kawaii Candy (kawaiicandy.ai) is a separate AI roleplay and character creator platform. Candy.ai is an AI girlfriend app with a similar-sounding name. We are not affiliated with Candy.ai." },
    { question: "Which is cheaper, Kawaii Candy or Candy.ai?", answer: "Kawaii Candy Pro is {{proPrice}} flat with unlimited chats and {{proMemoryLabel}}. Candy.ai starts around $13/month plus token costs for images and voice that can push real monthly spend much higher for active users." },
    { question: "Is Kawaii Candy good for AI girlfriend chat?", answer: "Yes. You can roleplay with companion-style characters or create your own AI girlfriend persona. Unlike Candy.ai, you can also browse community characters by tag and earn as a creator." },
    { question: "Does Kawaii Candy have image generation like Candy.ai?", answer: "Kawaii Candy focuses on character roleplay and creator earnings rather than heavy image and video generation. Upload character avatars and invest in deep personality writing instead of burning tokens on pictures." },
    { question: "Can I earn money on Kawaii Candy vs Candy.ai?", answer: "Only on Kawaii Candy. Candy.ai has no creator monetization. Kawaii Candy pays creators real money when fans tip popular public characters." },
    { question: "Which is better for AI roleplay?", answer: "Kawaii Candy is built for AI roleplay chat with tag discovery and creator tools. Candy.ai is optimized for one-on-one AI girlfriend experiences with media features." },
  ],
  relatedSlugs: ["character-ai", "replika", "crushon-ai"],
};
