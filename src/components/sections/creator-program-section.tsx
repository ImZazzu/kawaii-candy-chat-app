import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GlowCard } from "@/components/glow-card";
import { GradientText } from "@/components/gradient-text";
import { Heart, MessageSquare, TrendingUp, Wallet } from "lucide-react";

const bullets = [
  {
    icon: TrendingUp,
    text: "Publish characters and grow a fanbase with likes and comments",
  },
  {
    icon: Heart,
    text: "Receive credit tips when fans support your most popular bots",
  },
  {
    icon: Wallet,
    text: "Cash payouts for established creators with an engaged audience",
  },
  {
    icon: MessageSquare,
    text: "Build recurring characters fans return to again and again",
  },
];

export function CreatorProgramSection() {
  return (
    <section
      aria-labelledby="creator-heading"
      className="bg-muted/20 px-4 py-24"
    >
      <div className="container mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 id="creator-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              Turn your characters into a{" "}
              <GradientText as="span">creator business</GradientText>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Kawaii Candy is built for creators — not just players. Share your characters, build an
              audience, and earn when fans show their support.
            </p>
            <ul className="mt-8 space-y-4">
              {bullets.map((item) => (
                <li key={item.text} className="flex gap-3 text-sm text-muted-foreground">
                  <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden />
                  {item.text}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button
                size="lg"
                asChild
                className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
              >
                <Link href="/register">Start Creating</Link>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Tips are sent as in-app credits. Cash payouts apply to qualifying creators in the
              creator program.
            </p>
          </div>

          <GlowCard className="p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
              Creator snapshot
            </p>
            <p className="mt-4 text-2xl font-bold">Luna the Star Witch</p>
            <p className="mt-1 text-sm text-muted-foreground">by @mooncraft · 1.2k chats</p>
            <div className="mt-6 space-y-3 rounded-lg border border-border/50 bg-background/50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tips received</span>
                <span className="font-medium text-violet-300">+340 credits</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Likes</span>
                <span className="font-medium">89</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Creator tier</span>
                <span className="font-medium">Rising</span>
              </div>
            </div>
          </GlowCard>
        </div>
      </div>
    </section>
  );
}
