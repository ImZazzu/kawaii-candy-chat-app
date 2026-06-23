import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";

const tiers = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for trying Kawaii Candy and building your first characters.",
    highlights: ["Free-tier AI models", "20 messages of chat memory", "Create & chat with bots"],
    highlighted: false,
  },
  {
    name: "Pro",
    price: "Paid",
    description: "Unlock more models and deeper conversations for serious roleplay.",
    highlights: [
      "Pro + free-tier models",
      "80 messages of chat memory",
      "Image generation",
      "Priority creator features",
    ],
    highlighted: true,
  },
];

export function PricingTeaserSection() {
  return (
    <section aria-labelledby="pricing-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-12 text-center">
          <h2 id="pricing-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Start free. Upgrade when you need more.
          </h2>
          <p className="mt-4 text-muted-foreground">
            No credit card required to sign up. Upgrade for more models and longer chat memory.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {tiers.map((tier) => (
            <GlowCard
              key={tier.name}
              className={tier.highlighted ? "ring-1 ring-violet-500/40" : undefined}
            >
              <div className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xl font-bold">{tier.name}</h3>
                  {tier.highlighted && <Badge>Popular</Badge>}
                </div>
                <p className="text-3xl font-bold text-gradient">{tier.price}</p>
                <p className="mt-2 text-sm text-muted-foreground">{tier.description}</p>
                <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
                  {tier.highlights.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </div>
            </GlowCard>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Button size="lg" asChild variant="outline">
            <Link href="/register">Create Free Account</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
