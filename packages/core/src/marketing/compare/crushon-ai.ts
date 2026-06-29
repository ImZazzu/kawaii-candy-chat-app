import type { ComparePage } from "./types";

export const crushonAi: ComparePage = {
  slug: "crushon-ai",
  competitorName: "CrushOn AI",
  category: "RP",
  metaTitle: "Kawaii Candy vs CrushOn AI (2026): AI Roleplay & Creator Earnings",
  metaDescription:
    "Kawaii Candy vs CrushOn AI compared. Real-money creator payouts, {{proPrice}} Pro with {{proMemoryLabel}}, and tag-based community discovery.",
  keywords: ["crushon ai alternative", "crushon ai vs", "crushon ai comparison", "ai roleplay chat", "ai girlfriend chat"],
  heroEyebrow: "CrushOn AI alternative",
  heroHeadline: "Kawaii Candy vs CrushOn AI",
  heroSubhead:
    "CrushOn AI is a polished NSFW roleplay platform with in-app creator tips, but those tips stay as credits, not cash. Kawaii Candy pays creators real money at competitive {{proPrice}} pricing.",
  verdict: "Kawaii Candy wins on real-money creator payouts. CrushOn AI wins on model variety and image support.",
  verdictDetail:
    "CrushOn offers many free models and strong response quality, but creator tips don't pay real money. Kawaii Candy's creator program converts fan love into actual earnings while keeping Pro at {{proPrice}} with {{proMemoryLabel}}.",
  hubVerdict: "Real-money creator pay vs in-app credits only",
  comparisonRows: [
    { feature: "Free daily chats", kawaiiDynamic: "freeDailyChats", competitor: "~10 per day", winner: "kawaii" },
    { feature: "Pro price", kawaiiDynamic: "proPrice", competitor: "$9.99/mo", winner: "tie" },
    { feature: "Premium price", kawaiiDynamic: "premiumPrice", competitor: "$19.99/mo", winner: "tie" },
    { feature: "Chat memory", kawaiiDynamic: "chatMemoryMax", competitor: "Strong memory", winner: "tie", tooltip: "MEMORY_TOOLTIP" },
    { feature: "Free AI models", kawaii: "Free-tier models", competitor: "17+ free models", winner: "competitor" },
    { feature: "Creator tips", kawaii: "Real money payouts", competitor: "In-app credits only", winner: "kawaii" },
    { feature: "Image support", kawaii: "Character avatars", competitor: "Dynamic images (GIF/WebP)", winner: "competitor" },
    { feature: "Character library", kawaii: "Community growing", competitor: "200K+ bots", winner: "competitor" },
    { feature: "Community discovery", kawaiiDynamic: "communityDiscovery", competitor: "Browse tags only", winner: "kawaii" },
    { feature: "Mature roleplay", kawaii: "Optional (18+)", competitor: "No filter", winner: "tie" },
    { feature: "Response speed", kawaii: "Fast", competitor: "2-4s typical", winner: "tie" },
    { feature: "Publish and earn", kawaii: "Yes, real money", competitor: "Tips = credits only", winner: "kawaii" },
  ],
  whySwitch: [
    { icon: "wallet", title: "Real money, not credits", body: "CrushOn lets fans tip creators but payouts stay in-app. Kawaii Candy pays creators real money you can actually use." },
    { icon: "zap", title: "Better free tier", body: "{{freeDailyChats}} on Kawaii Candy free vs CrushOn's tighter daily limits. More room to fall in love before you pay." },
    { icon: "users", title: "Creator-first community", body: "Likes, comments, tags, and rising creator tiers built to help you grow an audience, not just host bots." },
    { icon: "sparkles", title: "Same price, creator upside", body: "Pro is {{proPrice}} on both, but only Kawaii Candy turns your popular characters into real income." },
  ],
  competitorPricing: [
    { name: "Free", price: "$0", bullets: ["~10 msgs/day", "Many free models", "Creator tips = credits"] },
    { name: "Standard", price: "$9.99/mo", bullets: ["More messages", "Better models", "Tips still credits only"], highlighted: true },
    { name: "Premium", price: "$19.99/mo", bullets: ["Best memory", "Priority access", "No cash creator payouts"] },
  ],
  pricingNote: "Headline prices match. The difference is what creators keep. Kawaii Candy pays real money; CrushOn keeps tips in a credit economy.",
  creatorHeadline: "CrushOn tips stay as credits. Kawaii Candy pays real money.",
  creatorBody:
    "CrushOn was early to creator tipping but creators can't withdraw cash. Kawaii Candy built a creator program where fan tips translate to real-money earnings. Publish characters, grow your stats, and get paid for work that resonates.",
  choosePanel: {
    competitorTitle: "Choose CrushOn AI if…",
    competitorBullets: [
      "You want 17+ free AI models including Claude and GPT without API keys",
      "Dynamic image support in chat matters to you",
      "In-app credit tips are enough and you don't need cash payouts",
      "You prefer their existing 200K+ bot library today",
    ],
    kawaiiTitle: "Choose Kawaii Candy if…",
    kawaiiBullets: [
      "You want creator tips paid as real money, not credits",
      "You want a more generous free tier ({{freeDailyChatsShort}})",
      "You're building a creator business around AI characters",
      "You want tag-based discovery with likes, comments, and fan growth",
    ],
  },
  faq: [
    { question: "Is Kawaii Candy better than CrushOn AI?", answer: "It depends. CrushOn AI has more free models and image support. Kawaii Candy wins on real-money creator payouts, a better free chat limit, and tag-based creator tools." },
    { question: "Can CrushOn AI creators earn real money?", answer: "CrushOn tips stay as in-app credits. Kawaii Candy pays creators real money from fan tips on public characters." },
    { question: "Which is cheaper, Kawaii Candy or CrushOn AI?", answer: "Paid tiers are similarly priced at {{proPrice}} and {{premiumPrice}}. Kawaii Candy's free tier includes {{freeDailyChatsShort}}. Value depends on whether creator cash payouts matter to you." },
    { question: "Is Kawaii Candy good for uncensored AI roleplay?", answer: "Yes. Adults can enable optional 18+ mode for mature roleplay, similar to CrushOn's no-filter approach." },
    { question: "Which has better AI roleplay quality?", answer: "CrushOn is known for strong model variety and response quality. Kawaii Candy focuses on consistent roleplay, longer memory on paid plans, and creator earnings." },
    { question: "Can I create AI girlfriend characters on both?", answer: "Yes. Both support companion-style romance RP. Kawaii Candy additionally lets you earn real money if your characters become fan favorites." },
  ],
  relatedSlugs: ["spicychat", "janitor-ai", "candy-ai"],
};
