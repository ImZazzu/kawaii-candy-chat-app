import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { GradientText } from "@/components/gradient-text";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";
import type { MarketingPlanContext } from "@kawaii/core/marketing/plan-benefits";

interface CompareFinalCtaProps {
  planContext: MarketingPlanContext;
}

export function CompareFinalCta({ planContext }: CompareFinalCtaProps) {
  return (
    <section aria-labelledby="compare-cta-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-4xl">
        <Card className="border-violet-500/20 bg-gradient-to-br from-violet-950/40 to-fuchsia-950/30 p-10 text-center glow-violet">
          <h2 id="compare-cta-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to try <GradientText as="span">Kawaii Candy</GradientText>?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Sign up free with {planContext.freeDailyChats.toLowerCase()}, no credit card. Create
            characters, explore the community by tag, and upgrade when you want unlimited chats and
            longer memory.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              asChild
              className="min-w-[180px] bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
            >
              <Link href="/register">Create Free Account</Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="min-w-[180px]">
              <Link href={DISCOVER_HOME}>Explore Characters</Link>
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
}
