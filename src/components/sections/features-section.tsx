import {
  Coins,
  Globe,
  Lock,
  MessageCircle,
  Sparkles,
  Wallet,
} from "lucide-react";
import { GlowCard } from "@/components/glow-card";

const features = [
  {
    icon: Sparkles,
    title: "Create any character",
    description:
      "Define personality, backstory, rules, and example dialogues so every bot feels unique.",
  },
  {
    icon: MessageCircle,
    title: "Real-time chat",
    description:
      "Streaming AI responses with tiered token context on paid plans for longer, in-character scenes.",
  },
  {
    icon: Globe,
    title: "Discover the community",
    description:
      "Browse public characters by tag, search by name, and find trending bots on Discover.",
  },
  {
    icon: Lock,
    title: "Public or private",
    description:
      "Keep creations personal, share with a link, or publish to the community — your choice.",
  },
  {
    icon: Coins,
    title: "Creator tips",
    description:
      "Earn in-app credits when fans tip your characters and support the stories they love most.",
  },
  {
    icon: Wallet,
    title: "Grow your audience",
    description:
      "Track chats, likes, and tips on your dashboard as you publish characters and build a fanbase.",
  },
];

export function FeaturesSection() {
  return (
    <section aria-labelledby="features-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 id="features-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to roleplay
          </h2>
          <p className="mt-4 text-muted-foreground">
            Create, chat, share, and grow — whether you are here to play or to build an audience.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <GlowCard key={feature.title} className="p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-violet-600/20 text-violet-300">
                <feature.icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </GlowCard>
          ))}
        </div>
      </div>
    </section>
  );
}
