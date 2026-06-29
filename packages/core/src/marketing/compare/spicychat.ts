import type { ComparePage } from "./types";

export const spicychat: ComparePage = {
  slug: "spicychat",
  competitorName: "SpicyChat",
  category: "RP",
  metaTitle: "Kawaii Candy vs SpicyChat (2026): AI Roleplay & Creator Comparison",
  metaDescription:
    "Kawaii Candy vs SpicyChat for uncensored AI roleplay. Pro plan with {{proMemoryLabel}} and real-money creator earnings.",
  keywords: ["spicychat alternative", "spicychat vs", "uncensored ai chat", "ai roleplay chat", "nsfw ai roleplay"],
  heroEyebrow: "SpicyChat alternative",
  heroHeadline: "Kawaii Candy vs SpicyChat",
  heroSubhead:
    "SpicyChat is a go-to for uncensored AI roleplay, but queues, memory limits, and no creator payouts leave money on the table. Kawaii Candy matches the freedom with better creator economics at {{proPrice}}.",
  verdict: "Kawaii Candy wins on creator earnings and memory. SpicyChat wins on free-tier message volume.",
  verdictDetail:
    "SpicyChat's free tier is generous for casual testing, but paid tiers climb to $15-25/month for better memory. Kawaii Candy Pro at {{proPrice}} delivers {{proMemoryLabel}} plus a creator program that pays real money.",
  hubVerdict: "Same freedom, better creator pay at {{proPrice}}",
  comparisonRows: [
    { feature: "Free daily chats", kawaiiDynamic: "freeDailyChats", competitor: "~50 per day", winner: "tie" },
    { feature: "Entry paid plan", kawaiiDynamic: "proPrice", competitor: "$5/mo (queue skip)", winner: "competitor" },
    { feature: "Best value unlimited", kawaiiDynamic: "proPrice", competitor: "$15-25/mo", winner: "kawaii" },
    { feature: "Chat memory (paid)", kawaiiDynamic: "chatMemoryPro", competitor: "Improves on higher tiers", winner: "kawaii", tooltip: "MEMORY_TOOLTIP" },
    { feature: "Mature roleplay", kawaii: "Optional (18+)", competitor: "Uncensored focus", winner: "tie" },
    { feature: "Character library", kawaii: "Community growing", competitor: "500K+ bots", winner: "competitor" },
    { feature: "Creator earnings", kawaiiDynamic: "creatorEarnings", competitor: "No creator payouts", winner: "kawaii" },
    { feature: "Community discovery", kawaiiDynamic: "communityDiscovery", competitor: "Browse tags only", winner: "kawaii" },
    { feature: "Wait queues (free)", kawaii: "No queues", competitor: "Yes at peak", winner: "kawaii" },
    { feature: "Signup", kawaiiDynamic: "signup", competitor: "Free", winner: "tie" },
  ],
  whySwitch: [
    { icon: "wallet", title: "Better value at {{proPrice}}", body: "SpicyChat's meaningful memory upgrades cost $15-25/month. Kawaii Candy Pro gives unlimited chats and {{proMemoryLabel}} for {{proPrice}} flat." },
    { icon: "trending", title: "Creators actually get paid", body: "Build popular characters on SpicyChat and the platform benefits. On Kawaii Candy, fans tip you and you earn real money." },
    { icon: "sparkles", title: "No wait queues", body: "Free users on Kawaii Candy don't sit in peak-hour queues. Start roleplaying immediately." },
    { icon: "users", title: "Social creator features", body: "Likes, comments, tags, and follower growth. Build a real audience around your characters, not just anonymous bot pages." },
  ],
  competitorPricing: [
    { name: "Free", price: "$0", bullets: ["~50 msgs/day", "Wait queues", "Basic memory"] },
    { name: "Get a Taste", price: "$5/mo", bullets: ["Skip queues", "Still limited memory"] },
    { name: "True Supporter", price: "~$15/mo", bullets: ["Better memory", "No creator earnings"], highlighted: true },
  ],
  pricingNote: "SpicyChat's $5 tier only skips queues. For memory that holds long roleplays, you pay more. Kawaii Candy Pro includes {{proMemoryLabel}} at {{proPrice}}.",
  creatorHeadline: "SpicyChat creators work for free. Kawaii Candy pays you.",
  creatorBody:
    "SpicyChat has hundreds of thousands of community bots but zero creator monetization. If you're writing compelling characters, Kawaii Candy lets fans tip you and pays out real money, turning your hobby into income.",
  choosePanel: {
    competitorTitle: "Choose SpicyChat if…",
    competitorBullets: [
      "You want the largest existing NSFW bot library right now",
      "A $5/month queue-skip is all you need",
      "You don't care about earning from characters you create",
      "You've already built an audience there",
    ],
    kawaiiTitle: "Choose Kawaii Candy if…",
    kawaiiBullets: [
      "You want {{proMemoryLabel}} at {{proPrice}} instead of paying $15-25",
      "You're a creator who wants real-money fan tips",
      "You want social features: likes, comments, tags, and a growing fanbase",
      "You want no wait queues even on the free tier",
    ],
  },
  faq: [
    { question: "Is Kawaii Candy a SpicyChat alternative?", answer: "Yes. Both support mature AI roleplay for adults. Kawaii Candy adds creator earnings, better memory per dollar at {{proPrice}}, and no wait queues on free." },
    { question: "Which is cheaper, Kawaii Candy or SpicyChat?", answer: "For unlimited chats with good memory, Kawaii Candy Pro at {{proPrice}} beats SpicyChat's $15-25 tiers. SpicyChat's $5 plan only skips queues." },
    { question: "Does Kawaii Candy have uncensored AI chat like SpicyChat?", answer: "Kawaii Candy offers optional 18+ mature roleplay for adults. SpicyChat is built specifically around uncensored content. Both work for adult roleplay." },
    { question: "Can I earn money as a creator on Kawaii Candy vs SpicyChat?", answer: "Only on Kawaii Candy. SpicyChat has no creator payout program." },
    { question: "Which has better chat memory?", answer: "Kawaii Candy Pro offers {{proMemoryLabel}} at {{proPrice}}. SpicyChat requires higher-priced tiers for comparable memory in long sessions." },
    { question: "Is Kawaii Candy good for AI girlfriend roleplay?", answer: "Yes. Create or discover companion-style characters by tag for romance RP, plus earn from fans if your characters get popular." },
  ],
  relatedSlugs: ["crushon-ai", "janitor-ai", "character-ai"],
};
