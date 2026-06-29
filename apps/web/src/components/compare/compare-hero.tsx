import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { GradientText } from "@/components/gradient-text";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";
import type { ComparePage } from "@kawaii/core/marketing/compare";

interface CompareHeroProps {
  page: ComparePage;
}

export function CompareHero({ page }: CompareHeroProps) {
  return (
    <section aria-labelledby="compare-hero-heading" className="relative px-4 pb-12 pt-8">
      <div className="absolute inset-0 bg-hero-radial" />
      <div className="container relative z-10 mx-auto max-w-4xl text-center">
        <Badge variant="secondary" className="mb-4 border-violet-500/30 bg-violet-500/10 text-violet-300">
          {page.heroEyebrow}
        </Badge>

        <h1 id="compare-hero-heading" className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          {page.heroHeadline}{" "}
          <GradientText as="span" className="block sm:inline">
            (2026)
          </GradientText>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">{page.heroSubhead}</p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button
            size="lg"
            asChild
            className="min-w-[180px] bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
          >
            <Link href="/register">Sign Up Free</Link>
          </Button>
          <Button variant="outline" size="lg" asChild className="min-w-[180px]">
            <Link href={DISCOVER_HOME}>Explore Characters</Link>
          </Button>
        </div>

        <Separator className="mx-auto mt-12 max-w-xs bg-border/50" />
      </div>
    </section>
  );
}
