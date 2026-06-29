import { buildPageMetadata } from "@/lib/seo";
import { listResolvedComparePages } from "@kawaii/core/marketing/compare";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { CompareBreadcrumb } from "@/components/compare/compare-breadcrumb";
import { CompareHubGrid } from "@/components/compare/compare-hub-grid";
import { CompareFinalCta } from "@/components/compare/compare-final-cta";
import { GradientText } from "@/components/gradient-text";
import { Badge } from "@/components/ui/badge";
import { getMarketingPlanContext } from "@kawaii/core/marketing/plan-benefits";

export const metadata = buildPageMetadata({
  title: "Compare Kawaii Candy vs AI Roleplay Competitors (2026)",
  description:
    "See how Kawaii Candy compares to Character.AI, Candy.ai, Janitor AI, SpicyChat, and more. Cheaper plans, longer memory, and real-money creator earnings.",
  path: "/compare",
  keywords: [
    "character ai alternative",
    "ai roleplay chat",
    "ai girlfriend chat",
    "kawaii candy vs",
    "best ai roleplay site",
  ],
});

export default async function CompareHubPage() {
  const [pages, planContext] = await Promise.all([
    listResolvedComparePages(),
    getMarketingPlanContext(),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <CompareBreadcrumb />
      <main>
        <section className="relative px-4 pb-12 pt-4 text-center">
          <div className="absolute inset-0 bg-hero-radial" />
          <div className="container relative z-10 mx-auto max-w-4xl">
            <Badge variant="secondary" className="mb-4 border-violet-500/30 bg-violet-500/10 text-violet-300">
              Comparisons
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Kawaii Candy vs{" "}
              <GradientText as="span">the competition</GradientText>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              Honest side-by-side comparisons for AI roleplay, AI girlfriend chat, and creator earnings.
              Find out why roleplayers and creators are switching to Kawaii Candy.
            </p>
          </div>
        </section>

        <section className="px-4 py-16">
          <div className="container mx-auto max-w-6xl">
            <CompareHubGrid pages={pages} />
          </div>
        </section>

        <CompareFinalCta planContext={planContext} />
      </main>
      <MarketingFooter />
    </div>
  );
}
