import type { CompareIconKey } from "@kawaii/core/marketing/compare";
import type { ComparePage } from "@kawaii/core/marketing/compare";
import { GlowCard } from "@/components/glow-card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Heart,
  MessageSquare,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";

const iconMap = {
  wallet: Wallet,
  heart: Heart,
  sparkles: Sparkles,
  users: Users,
  shield: Shield,
  zap: Zap,
  message: MessageSquare,
  trending: TrendingUp,
} satisfies Record<CompareIconKey, typeof Wallet>;

interface CompareWhySwitchProps {
  page: ComparePage;
}

export function CompareWhySwitch({ page }: CompareWhySwitchProps) {
  return (
    <section aria-labelledby="why-switch-heading" className="bg-muted/20 px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 id="why-switch-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Why switch to Kawaii Candy?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Four reasons roleplayers and creators are moving from {page.competitorName}.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {page.whySwitch.map((item) => {
            const Icon = iconMap[item.icon];
            return (
              <GlowCard key={item.title} innerClassName="p-6">
                <div className="flex gap-4">
                  <Avatar className="h-11 w-11 shrink-0 border border-violet-500/20 bg-violet-500/10">
                    <AvatarFallback className="bg-transparent text-violet-300">
                      <Icon className="h-5 w-5" aria-hidden />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
                  </div>
                </div>
              </GlowCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
