import type { ComparePage } from "./types";

export const replika: ComparePage = {
  slug: "replika",
  competitorName: "Replika",
  category: "Companion",
  metaTitle: "Kawaii Candy vs Replika (2026): AI Girlfriend & Roleplay Comparison",
  metaDescription:
    "Kawaii Candy vs Replika for AI girlfriend chat and roleplay. Multi-character freedom, {{proPrice}} Pro, and earn real money as a creator.",
  keywords: [
    "replika alternative",
    "ai girlfriend chat",
    "ai girlfriend free",
    "best ai girlfriend app",
    "replika vs",
  ],
  heroEyebrow: "Replika alternative",
  heroHeadline: "Kawaii Candy vs Replika",
  heroSubhead:
    "Replika is the famous AI companion: one relationship, subscription upsells, and no creator economy. Kawaii Candy is for roleplayers who want many characters, tag discovery, and real-money creator earnings at half the price.",
  verdict: "Kawaii Candy wins on price, multi-character RP, and creator earnings. Replika wins on companion bonding features.",
  verdictDetail:
    "Replika optimizes for a single AI friend with voice, AR, and relationship mechanics, but plans climb past $20/month. Kawaii Candy is {{proPrice}} for unlimited chats across unlimited characters plus a creator program.",
  hubVerdict: "Multi-character RP + creators at half the price",
  comparisonRows: [
    { feature: "Core experience", kawaii: "Multi-character roleplay", competitor: "Single AI companion", winner: "tie" },
    { feature: "Starting price", kawaii: "Free", competitor: "Free (limited)", winner: "tie" },
    { feature: "Main paid plan", kawaiiDynamic: "proPrice", competitor: "~$20/mo", winner: "kawaii" },
    { feature: "Daily chats (free)", kawaiiDynamic: "freeDailyChats", competitor: "Limited", winner: "kawaii" },
    { feature: "Chat memory", kawaiiDynamic: "chatMemoryMax", competitor: "Relationship memory", winner: "tie", tooltip: "MEMORY_TOOLTIP" },
    { feature: "AI girlfriend focus", kawaii: "Any character you want", competitor: "One Replika companion", winner: "tie" },
    { feature: "Voice / AR features", kawaii: "Not yet", competitor: "Voice calls, AR (upsells)", winner: "competitor" },
    { feature: "Creator earnings", kawaiiDynamic: "creatorEarnings", competitor: "No creator program", winner: "kawaii" },
    { feature: "Community discovery", kawaiiDynamic: "communityDiscovery", competitor: "Your Replika only", winner: "kawaii" },
    { feature: "Mature roleplay", kawaii: "Optional (18+)", competitor: "Restricted / paid unlock", winner: "kawaii" },
    { feature: "Romance RP", kawaii: "Full freedom (18+)", competitor: "Companion romance focus", winner: "tie" },
  ],
  whySwitch: [
    { icon: "wallet", title: "Half the price", body: "Replika Pro climbs to ~$20/month with upsells. Kawaii Candy Pro is {{proPrice}} with unlimited chats and {{proMemoryLabel}}." },
    { icon: "users", title: "More than one companion", body: "Chat any character by tag: anime, fantasy, horror, romance, or create your own AI girlfriend persona. Not locked to one bot." },
    { icon: "trending", title: "Earn from your creations", body: "Replika has no creator economy. Build popular characters on Kawaii Candy and earn real money from fan tips." },
    { icon: "sparkles", title: "True roleplay freedom", body: "Multi-character scenes, public adventures, and tag-based community discovery, not just 1-on-1 companion chat." },
  ],
  competitorPricing: [
    { name: "Free", price: "$0", bullets: ["Limited messages", "Basic companion", "Short memory"] },
    { name: "Replika Pro", price: "~$20/mo", bullets: ["More features", "Better responses", "Upsells for voice/AR"], highlighted: true },
    { name: "Ultra / MAX", price: "$25-60+/mo", bullets: ["Voice add-ons", "Premium companion features"] },
  ],
  pricingNote: "Replika's companion experience is polished but expensive. Kawaii Candy delivers AI roleplay and creator earnings at {{proPrice}}.",
  creatorHeadline: "Replika is for consumers. Kawaii Candy is for creators too.",
  creatorBody:
    "Replika users pay to chat with their AI friend. Kawaii Candy users can also build characters others love and earn real money when fans tip. If you're creative, not just conversational, Kawaii Candy is your platform.",
  choosePanel: {
    competitorTitle: "Choose Replika if…",
    competitorBullets: [
      "You want one dedicated AI companion with relationship progression",
      "Voice calls and AR companion features matter most",
      "You're not interested in multi-character or community roleplay",
      "You don't want to create or publish characters",
    ],
    kawaiiTitle: "Choose Kawaii Candy if…",
    kawaiiBullets: [
      "You want AI girlfriend chat plus hundreds of other characters by tag",
      "You want to pay {{proPrice}} instead of $20+ per month",
      "You're a creator who wants real-money earnings from characters",
      "You want optional 18+ roleplay beyond companion small talk",
    ],
  },
  faq: [
    { question: "Is Kawaii Candy a Replika alternative for AI girlfriend chat?", answer: "Yes. You can create or discover companion-style characters for romance and AI girlfriend roleplay. Kawaii Candy also offers multi-character freedom and creator earnings Replika lacks." },
    { question: "Is Kawaii Candy cheaper than Replika?", answer: "Yes. Kawaii Candy Pro is {{proPrice}}. Replika Pro is typically around $20/month with additional upsells for voice and premium features." },
    { question: "Can I have an AI girlfriend on Kawaii Candy?", answer: "Absolutely. Create a custom companion character with personality, backstory, and romance-oriented dialogues, or discover girlfriend-style bots by tag in the community." },
    { question: "Does Replika let creators earn money?", answer: "No. Replika is a consumer companion app. Kawaii Candy pays creators real money when fans tip public characters." },
    { question: "Which has better memory?", answer: "Replika focuses on long-term companion relationship memory. Kawaii Candy Premium offers {{premiumMemoryLabel}} for extended roleplay sessions across any character." },
    { question: "Is Kawaii Candy free to try?", answer: "Yes. {{freeDailyChats}} with standard memory, no credit card. Upgrade when you want unlimited chats and {{proMemoryLabel}} on Pro." },
  ],
  relatedSlugs: ["candy-ai", "character-ai", "polybuzz"],
};
