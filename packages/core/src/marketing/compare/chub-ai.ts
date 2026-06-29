import type { ComparePage } from "./types";

export const chubAi: ComparePage = {
  slug: "chub-ai",
  competitorName: "Venus Chub AI",
  category: "BYOK",
  metaTitle: "Kawaii Candy vs Chub AI (2026): Simpler AI Roleplay Alternative",
  metaDescription:
    "Kawaii Candy vs Venus Chub AI. Skip BYOK setup. Free start, {{proPrice}} Pro, real-money creator earnings for AI roleplay.",
  keywords: ["chub ai alternative", "venus chub ai alternative", "ai roleplay chat", "character ai alternative", "byok ai roleplay"],
  heroEyebrow: "Chub AI alternative",
  heroHeadline: "Kawaii Candy vs Venus Chub AI",
  heroSubhead:
    "Chub AI attracts hardcore roleplayers with lorebooks and BYOK flexibility at $5/month. Kawaii Candy is the pick for everyone who wants to start instantly, skip API keys, and earn real money from characters.",
  verdict: "Kawaii Candy wins on simplicity and creator payouts. Chub AI wins on lorebook depth and BYOK pricing.",
  verdictDetail:
    "Chub's Mercury plan at $5/month is cheap for power users who bring their own keys. Kawaii Candy trades BYOK complexity for instant access, tag discovery, and real-money earnings at {{proPrice}}.",
  hubVerdict: "No BYOK setup + real creator payouts",
  comparisonRows: [
    { feature: "Setup", kawaii: "Sign up and chat", competitor: "Often needs API key (BYOK)", winner: "kawaii" },
    { feature: "Cheapest paid plan", kawaiiDynamic: "proPrice", competitor: "$5/mo (Mercury)", winner: "competitor" },
    { feature: "Total cost (typical)", kawaiiDynamic: "proPrice", competitor: "$5 + API fees", winner: "tie" },
    { feature: "Chat memory", kawaiiDynamic: "chatMemoryMax", competitor: "Strong with lorebook", winner: "tie", tooltip: "MEMORY_TOOLTIP" },
    { feature: "Lorebook tools", kawaii: "Personality + examples", competitor: "Industry-leading lorebook", winner: "competitor" },
    { feature: "Character library", kawaii: "Community growing", competitor: "60K+ cards", winner: "competitor" },
    { feature: "Creator earnings", kawaiiDynamic: "creatorEarnings", competitor: "No creator payouts", winner: "kawaii" },
    { feature: "Community discovery", kawaiiDynamic: "communityDiscovery", competitor: "Browse cards only", winner: "kawaii" },
    { feature: "Beginner friendly", kawaii: "Very easy", competitor: "Steep for newcomers", winner: "kawaii" },
    { feature: "Mature roleplay", kawaii: "Optional (18+)", competitor: "Uncensored", winner: "tie" },
    { feature: "Daily chats (free)", kawaiiDynamic: "freeDailyChats", competitor: "Limited on platform models", winner: "kawaii" },
  ],
  whySwitch: [
    { icon: "zap", title: "Zero configuration", body: "No OpenAI keys, no proxy setup, no model picker paralysis. Open Kawaii Candy and start roleplaying in under a minute." },
    { icon: "trending", title: "Creators earn real money", body: "Chub AI has no creator monetization. Publish on Kawaii Candy and get paid when fans tip your best characters." },
    { icon: "users", title: "Tag-based discovery", body: "Browse by tags, likes, and comments. Find trending characters and build your own following." },
    { icon: "sparkles", title: "{{proMemoryShort}}", body: "One clear upgrade path: unlimited chats and much longer memory without juggling API billing." },
  ],
  competitorPricing: [
    { name: "Free (BYOK)", price: "$0", bullets: ["Bring your own API key", "Full features", "Technical setup"] },
    { name: "Mercury", price: "$5/mo", bullets: ["Platform models", "Unlimited on select models", "No creator pay"], highlighted: true },
    { name: "Mars", price: "$20/mo", bullets: ["Premium models", "Best quality", "Still no creator payouts"] },
  ],
  pricingNote: "Chub's $5 plan looks cheaper but BYOK users still pay API costs. Kawaii Candy is {{proPrice}} all-in with no hidden bills.",
  creatorHeadline: "Chub AI has lorebooks. Kawaii Candy has a creator paycheck.",
  creatorBody:
    "Worldbuilding on Chub is deep, but your audience doesn't pay you. Kawaii Candy combines solid character creation with a creator program that pays real money, so the characters fans love actually support you.",
  choosePanel: {
    competitorTitle: "Choose Chub AI if…",
    competitorBullets: [
      "You want lorebook-level worldbuilding and BYOK control",
      "You already have API keys and want $5/month platform access",
      "You're a hardcore roleplayer who enjoys technical setup",
      "The 60K+ card library is your main draw",
    ],
    kawaiiTitle: "Choose Kawaii Candy if…",
    kawaiiBullets: [
      "You want to start chatting without API keys or configuration",
      "You want to earn real money from characters you publish",
      "You prefer tag-based discovery with likes, comments, and fans",
      "You want predictable {{proPrice}} pricing with {{proMemoryLabel}}",
    ],
  },
  faq: [
    { question: "Is Kawaii Candy a Chub AI alternative?", answer: "Yes, especially for users who want AI roleplay without BYOK setup and who want to earn real money as creators. Chub AI is better for lorebook power users." },
    { question: "Is Kawaii Candy cheaper than Chub AI?", answer: "Chub's Mercury plan is $5/month but many users also pay API costs. Kawaii Candy Pro is {{proPrice}} all-in with unlimited chats and {{proMemoryLabel}}." },
    { question: "Does Kawaii Candy have lorebooks like Chub AI?", answer: "Kawaii Candy uses personality prompts, backstory, rules, and example dialogues. It's simpler than Chub's lorebook system but faster to create, tag, and publish." },
    { question: "Can I earn money on Kawaii Candy vs Chub AI?", answer: "Only on Kawaii Candy. Chub AI has no creator payout program." },
    { question: "Which is better for beginners?", answer: "Kawaii Candy. Sign up free and chat immediately. Chub AI's BYOK path has a steeper learning curve." },
    { question: "Do both support mature AI roleplay?", answer: "Yes. Both allow adult content. Kawaii Candy uses optional 18+ mode; Chub is known for uncensored creative freedom." },
  ],
  relatedSlugs: ["janitor-ai", "character-ai", "spicychat"],
};
