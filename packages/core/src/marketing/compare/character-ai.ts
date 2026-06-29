import type { ComparePage } from "./types";

export function characterAiPage(): ComparePage {
  return {
    slug: "character-ai",
    competitorName: "Character.AI",
    category: "RP",
    metaTitle: "Kawaii Candy vs Character.AI (2026): Best AI Roleplay Alternative",
    metaDescription:
      "Compare Kawaii Candy vs Character.AI for AI roleplay, optional mature themes, and creator earnings. Same $9.99 Pro tier with more freedom for creators.",
    keywords: [
      "character ai alternative",
      "character ai nsfw alternative",
      "sites like character ai",
      "ai roleplay chat",
      "kawaii candy vs character ai",
    ],
    heroEyebrow: "Character.AI alternative",
    heroHeadline: "Kawaii Candy vs Character.AI",
    heroSubhead:
      "Character.AI has the biggest library, but filters block mature roleplay and creators can't earn. Kawaii Candy gives you community characters, optional 18+ RP, and real-money creator payouts at the same {{proPrice}} price point.",
    verdict: "Kawaii Candy wins for creators, mature roleplay, and earning from your characters.",
    verdictDetail:
      "At {{proPrice}}, both platforms charge the same for their main paid tier. Kawaii Candy unlocks optional mature roleplay, {{proMemoryShort}}, and a creator program that pays real money. Character.AI still leads on raw library size and mobile polish.",
    hubVerdict: "Optional mature RP + creator payouts at the same {{proPrice}} tier",
    comparisonRows: [
      { feature: "Free daily chats", kawaiiDynamic: "freeDailyChats", competitor: "Unlimited", winner: "competitor" },
      { feature: "Pro monthly price", kawaiiDynamic: "proPrice", competitor: "$9.99/mo (c.ai+)", winner: "tie" },
      { feature: "Chat memory", kawaiiDynamic: "chatMemoryPro", competitor: "Short memory", winner: "kawaii", tooltip: "MEMORY_TOOLTIP" },
      { feature: "Mature roleplay", kawaii: "Optional (18+)", competitor: "Strictly blocked", winner: "kawaii" },
      { feature: "Creator earnings", kawaiiDynamic: "creatorEarnings", competitor: "No creator payouts", winner: "kawaii" },
      { feature: "Community discovery", kawaiiDynamic: "communityDiscovery", competitor: "Browse only", winner: "kawaii" },
      { feature: "Character library", kawaii: "Growing community", competitor: "10M+ characters", winner: "competitor" },
      { feature: "Group chat rooms", kawaii: "Coming soon", competitor: "Yes (c.ai+)", winner: "competitor" },
      { feature: "Voice calls", kawaii: "Not yet", competitor: "30+ voices", winner: "competitor" },
      { feature: "Publish your own bots", kawaii: "Yes, earn from tips", competitor: "Yes, no earnings", winner: "kawaii" },
      { feature: "Mobile apps", kawaii: "Web-first", competitor: "iOS + Android", winner: "competitor" },
      { feature: "Signup", kawaiiDynamic: "signup", competitor: "Free, no card", winner: "tie" },
    ],
    whySwitch: [
      { icon: "shield", title: "Optional mature roleplay", body: "Enable 18+ mode when you want darker fantasy, romance, or combat without Character.AI's hard filters killing your scene mid-chat." },
      { icon: "wallet", title: "Earn real money as a creator", body: "Publish characters fans love and get paid when they tip you. Character.AI has no creator monetization, so your work stays free for everyone else." },
      { icon: "sparkles", title: "{{proMemoryShort}}", body: "Characters remember much more of your story on the paid plan. No more repeating plot points because the bot forgot what happened ten messages ago." },
      { icon: "users", title: "Community discovery", body: "Browse creator-made characters by tags across anime, fantasy, romance, and horror. Follow creators building recurring fan favorites." },
    ],
    competitorPricing: [
      { name: "Free", price: "$0", bullets: ["Unlimited messages", "Full library access", "Strict SFW filters", "Waiting rooms at peak"] },
      { name: "c.ai+", price: "$9.99/mo", bullets: ["Faster responses", "Priority access", "Imagine Gallery", "Still no mature RP"], highlighted: true },
    ],
    pricingNote: "Character.AI's free tier is generous on message count, but you pay with filters and short memory. Kawaii Candy Pro at {{proPrice}} gives unlimited chats and {{proMemoryLabel}}.",
    creatorHeadline: "Turn characters into income Character.AI won't let you earn from",
    creatorBody:
      "On Character.AI, your most popular bots drive traffic for the platform but you don't get paid. Kawaii Candy's creator program lets fans tip your characters and pays you real money. Publish publicly, grow likes and chats, and build a fanbase that actually supports you.",
    choosePanel: {
      competitorTitle: "Choose Character.AI if…",
      competitorBullets: [
        "You want the absolute largest character library and polished mobile apps",
        "SFW-only roleplay is fine and you never need mature themes",
        "You don't care about earning from characters you create",
        "Group chat rooms with multiple AIs matter most to you",
      ],
      kawaiiTitle: "Choose Kawaii Candy if…",
      kawaiiBullets: [
        "You want optional 18+ roleplay without filters killing your scene",
        "You're a creator who wants to earn real money from fan tips",
        "You want {{proMemoryLabel}} at the same {{proPrice}} price",
        "You prefer discovering community-made characters by tags across every genre",
      ],
    },
    faq: [
      { question: "Is Kawaii Candy a Character.AI alternative?", answer: "Yes. Kawaii Candy is a strong Character.AI alternative for AI roleplay chat, especially if you want optional mature themes, longer chat memory on paid plans, and a creator program that pays real money." },
      { question: "Can I do NSFW roleplay on Kawaii Candy vs Character.AI?", answer: "Character.AI blocks mature content entirely. Kawaii Candy lets adults enable optional 18+ mode for mature roleplay while keeping SFW guardrails on by default for everyone else." },
      { question: "Is Kawaii Candy cheaper than Character.AI?", answer: "Both charge {{proPrice}} for their main paid tier. Kawaii Candy gives you {{proMemoryLabel}}, optional mature RP, and creator earnings at that price." },
      { question: "Does Kawaii Candy have as many characters as Character.AI?", answer: "Not yet. Character.AI's library is massive. Kawaii Candy is growing fast with community creators publishing public characters you can find by tags. You can also create your own and earn when fans tip you." },
      { question: "Can I earn money creating AI characters on Kawaii Candy?", answer: "Yes. Fans can tip your public characters and Kawaii Candy pays creators real money. Character.AI has no equivalent creator payout program." },
      { question: "Do I need a credit card to try Kawaii Candy?", answer: "No. Sign up free with {{freeDailyChats}} and standard memory. Upgrade to Pro when you want unlimited chats and {{proMemoryLabel}}." },
      { question: "Which is better for AI girlfriend roleplay?", answer: "Both work for companion-style chat. Kawaii Candy supports multiple characters and optional romance RP with creator-made personas. Character.AI has more premade bots but blocks mature romance scenes." },
    ],
    relatedSlugs: ["candy-ai", "janitor-ai", "spicychat"],
  };
}

export const characterAi = characterAiPage();
