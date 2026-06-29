import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { GlowCard } from "@/components/glow-card";
import { GradientText } from "@/components/gradient-text";
import type { ComparePage } from "@kawaii/core/marketing/compare";

interface CompareCreatorSectionProps {
  page: ComparePage;
}

export function CompareCreatorSection({ page }: CompareCreatorSectionProps) {
  return (
    <section aria-labelledby="creator-heading" className="bg-muted/20 px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <Badge variant="secondary" className="mb-4 border-violet-500/30 bg-violet-500/10 text-violet-300">
              Creator program
            </Badge>
            <h2 id="creator-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
              <GradientText as="span">{page.creatorHeadline}</GradientText>
            </h2>
            <p className="mt-4 text-muted-foreground">{page.creatorBody}</p>
            <Button
              size="lg"
              asChild
              className="mt-8 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
            >
              <Link href="/register">Start Creating</Link>
            </Button>
          </div>

          <GlowCard innerClassName="p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
              Creator earnings snapshot
            </p>
            <p className="mt-4 text-2xl font-bold">Luna the Star Witch</p>
            <p className="mt-1 text-sm text-muted-foreground">by @mooncraft · 1.2k chats</p>
            <Separator className="my-6 bg-border/50" />
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tips earned</span>
                <span className="font-medium text-violet-300">$127.50</span>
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
            <p className="mt-6 text-xs text-muted-foreground">
              Fans tip your public characters. You earn real money.
            </p>
          </GlowCard>
        </div>
      </div>
    </section>
  );
}
