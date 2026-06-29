import type { ComparePage } from "./types";

export const janitorAi: ComparePage = {
  slug: "janitor-ai",
  competitorName: "Janitor AI",
  category: "BYOK",
  metaTitle: "Kawaii Candy vs Janitor AI (2026): Easier AI Roleplay Alternative",
  metaDescription:
    "Compare Kawaii Candy vs Janitor AI. No API keys required. Start free, upgrade at {{proPrice}}, earn real money from your characters.",
  keywords: ["janitor ai alternative", "janitor ai vs", "ai roleplay chat", "janitor ai free alternative", "character ai alternative"],
  heroEyebrow: "Janitor AI alternative",
  heroHeadline: "Kawaii Candy vs Janitor AI",
  heroSubhead:
    "Janitor AI is powerful for tinkerers with API keys and a massive bot library. Kawaii Candy is for everyone else: sign up free, chat instantly, upgrade cheap, and earn real money from characters you publish.",
  verdict: "Kawaii Candy wins for beginners, flat pricing, and creator payouts. Janitor AI wins for BYOK power users.",
  verdictDetail:
    "Janitor AI's 2M+ character library and lorebook tools attract hardcore roleplayers, but free tier quality depends on setup and API keys. Kawaii Candy works out of the box with no technical setup and pays creators real money.",
  hubVerdict: "No API keys. Start free and earn as a creator.",
  comparisonRows: [
    { feature: "Setup required", kawaii: "None, sign up and chat", competitor: "Often needs API key", winner: "kawaii" },
    { feature: "Free daily chats", kawaiiDynamic: "freeDailyChats", competitor: "Varies by setup", winner: "tie" },
    { feature: "Pro price", kawaiiDynamic: "proPrice", competitor: "$9.99/mo + API costs", winner: "kawaii" },
    { feature: "Chat memory", kawaiiDynamic: "chatMemoryMax", competitor: "Varies by model", winner: "tie", tooltip: "MEMORY_TOOLTIP" },
    { feature: "Character library", kawaii: "Growing community", competitor: "2M+ bots", winner: "competitor" },
    { feature: "Lorebook / advanced tools", kawaii: "Personality + examples", competitor: "Deep lorebook system", winner: "competitor" },
    { feature: "Bring your own API key", kawaii: "Not needed", competitor: "Yes (power users)", winner: "competitor" },
    { feature: "Creator earnings", kawaiiDynamic: "creatorEarnings", competitor: "No creator payouts", winner: "kawaii" },
    { feature: "Community discovery", kawaiiDynamic: "communityDiscovery", competitor: "Browse bots only", winner: "kawaii" },
    { feature: "Mature roleplay", kawaii: "Optional (18+)", competitor: "Limitless mode", winner: "tie" },
    { feature: "Response speed", kawaii: "Fast native models", competitor: "Can be slow on free", winner: "kawaii" },
    { feature: "Beginner friendly", kawaii: "Very easy", competitor: "Steep learning curve", winner: "kawaii" },
  ],
  whySwitch: [
    { icon: "zap", title: "No API key headaches", body: "Start chatting in seconds. Janitor AI's best quality often requires connecting OpenAI or Claude keys and paying per use on top of subscriptions." },
    { icon: "wallet", title: "Predictable {{proPrice}} pricing", body: "One flat Pro plan with unlimited chats and {{proMemoryLabel}}. No surprise API bills at the end of the month." },
    { icon: "trending", title: "Get paid for your bots", body: "Janitor AI creators build audience for the platform. Kawaii Candy pays you real money when fans tip your characters." },
    { icon: "sparkles", title: "Polished out of the box", body: "Clean interface, fast replies, and models tuned for roleplay, not a sandbox you have to configure yourself." },
  ],
  competitorPricing: [
    { name: "Free", price: "$0", bullets: ["Built-in model (limited)", "Or bring your own API key", "Quality varies"] },
    { name: "Pro", price: "$9.99/mo", bullets: ["Removes limits", "May still need API key for best quality", "No creator earnings"], highlighted: true },
    { name: "+ API costs", price: "$10-30+/mo", bullets: ["GPT-4 / Claude usage", "Pay per token to OpenAI etc."] },
  ],
  pricingNote: "Janitor AI can be cheap or expensive depending on your API setup. Kawaii Candy's total cost is predictable: free to start, {{proPrice}} for Pro, {{premiumPrice}} for Premium.",
  creatorHeadline: "Janitor AI's creators don't get paid. Yours do on Kawaii Candy.",
  creatorBody:
    "You can spend hours building lorebooks and detailed bots on Janitor AI and never see a dollar. Kawaii Candy rewards creators whose characters fans love. Publish publicly, grow your stats, and earn real money from tips.",
  choosePanel: {
    competitorTitle: "Choose Janitor AI if…",
    competitorBullets: [
      "You want BYOK flexibility with GPT-4, Claude, or open-source models",
      "You need lorebook-level worldbuilding tools",
      "You're comfortable with technical setup and API billing",
      "The 2M+ existing bot library is your top priority",
    ],
    kawaiiTitle: "Choose Kawaii Candy if…",
    kawaiiBullets: [
      "You want to start chatting immediately with zero setup",
      "You prefer flat {{proPrice}} pricing without API surprise bills",
      "You want to earn real money from characters you create",
      "You want tag-based discovery and a cleaner daily roleplay experience",
    ],
  },
  faq: [
    { question: "Is Kawaii Candy a good Janitor AI alternative?", answer: "Yes, especially if you want AI roleplay without API keys, flat pricing, and creator earnings. Janitor AI is better for power users who want BYOK and lorebook depth." },
    { question: "Do I need an API key on Kawaii Candy?", answer: "No. Kawaii Candy includes AI models out of the box. Janitor AI often requires connecting your own API key for the best quality." },
    { question: "Which has more characters, Kawaii Candy or Janitor AI?", answer: "Janitor AI has a larger existing library (2M+). Kawaii Candy's community is growing and creators can earn money publishing new characters with tags." },
    { question: "Is Kawaii Candy cheaper than Janitor AI?", answer: "For most users, yes. Kawaii Candy Pro is {{proPrice}} all-in. Janitor AI Pro is also $9.99 but many users pay extra for API usage." },
    { question: "Can I do uncensored AI roleplay on both?", answer: "Both support mature roleplay. Janitor AI has limitless mode. Kawaii Candy offers optional 18+ for adults while keeping SFW defaults for everyone." },
    { question: "Can creators earn money on Kawaii Candy vs Janitor AI?", answer: "Only on Kawaii Candy. Janitor AI has no creator payout program. Kawaii Candy pays creators real money from fan tips." },
  ],
  relatedSlugs: ["chub-ai", "spicychat", "character-ai"],
};
