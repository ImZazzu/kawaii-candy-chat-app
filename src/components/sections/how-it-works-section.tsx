import { Coins, MessageCircle, Share2, Sparkles } from "lucide-react";
import { GlowCard } from "@/components/glow-card";

const steps = [
  {
    icon: Sparkles,
    title: "Create Your Character",
    description:
      "Define their personality, backstory, rules, and speaking style with a simple form.",
  },
  {
    icon: MessageCircle,
    title: "Chat in Real-Time",
    description:
      "Jump into a conversation with streaming AI responses that feel natural and immersive.",
  },
  {
    icon: Share2,
    title: "Share or Keep Private",
    description:
      "Publish your bot to the community or keep it unlisted for personal roleplay.",
  },
  {
    icon: Coins,
    title: "Earn from Fans",
    description:
      "Grow an audience and earn credits from tips — with cash payouts for established creators.",
  },
];

export function HowItWorksSection() {
  return (
    <section aria-labelledby="how-it-works-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 id="how-it-works-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-4 text-muted-foreground">
            From idea to audience in four simple steps.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <GlowCard key={step.title} className="p-6 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-violet-600/20 text-violet-300">
                <step.icon className="h-6 w-6" />
              </div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-400">
                Step {index + 1}
              </p>
              <h3 className="mb-2 text-lg font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </GlowCard>
          ))}
        </div>
      </div>
    </section>
  );
}
