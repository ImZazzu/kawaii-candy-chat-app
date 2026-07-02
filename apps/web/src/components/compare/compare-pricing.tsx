import { BRAND_NAME } from "@kawaii/core/config/brand";
import { formatPlanPrice } from "@kawaii/core/billing/format-plan-price";
import { resolvePlanDisplayBullets } from "@kawaii/core/marketing/plan-benefits-core";
import type { MarketingPlanContext } from "@kawaii/core/marketing/plan-benefits";
import { listActivePlans } from "@kawaii/core/subscriptions/plans";
import type { ComparePage, CompetitorPricingTier } from "@kawaii/core/marketing/compare";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface ComparePricingProps {
  page: ComparePage;
  planContext: MarketingPlanContext;
}

function tierGridClass(count: number): string {
  if (count >= 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  if (count === 2) return "grid-cols-1 sm:grid-cols-2";
  return "grid-cols-1";
}

function CompetitorTierCard({ tier }: { tier: CompetitorPricingTier }) {
  return (
    <Card
      className={cn(
        "flex h-full flex-col border-border/50 bg-card/30",
        tier.highlighted && "ring-1 ring-border"
      )}
    >
      <div className="flex h-full flex-col p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-semibold">{tier.name}</span>
          {tier.highlighted ? (
            <Badge variant="outline" className="shrink-0 text-muted-foreground">
              Popular
            </Badge>
          ) : null}
        </div>
        <p className="text-2xl font-bold">{tier.price}</p>
        <Separator className="my-4 bg-border/50" />
        <ul className="space-y-1.5 text-sm text-muted-foreground">
          {tier.bullets.map((bullet) => (
            <li key={bullet}>· {bullet}</li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export async function ComparePricing({ page, planContext }: ComparePricingProps) {
  const plans = await listActivePlans();
  const baselineTokens = planContext.freePlan.maxContextTokens;
  const kawaiiGrid = tierGridClass(plans.length);
  const competitorGrid = tierGridClass(page.competitorPricing.length);

  return (
    <section aria-labelledby="pricing-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 id="pricing-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Pricing showdown
          </h2>
          <p className="mt-4 text-muted-foreground">{page.pricingNote}</p>
        </div>

        <div className="space-y-10">
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-violet-400">
              {BRAND_NAME}
            </h3>
            <div className={cn("grid gap-4", kawaiiGrid)}>
              {plans.map((plan) => (
                <GlowCard
                  key={plan.slug}
                  className={cn("h-full", plan.slug === "pro" && "ring-1 ring-violet-500/40")}
                  innerClassName="flex h-full flex-col p-5"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="font-semibold">{plan.name}</span>
                    {plan.slug === "pro" ? (
                      <Badge className="shrink-0">Best value</Badge>
                    ) : null}
                  </div>
                  <p className="text-2xl font-bold text-gradient">
                    {formatPlanPrice(plan.priceCents, plan.billingInterval)}
                  </p>
                  <Separator className="my-4 bg-border/50" />
                  <ul className="space-y-1.5 text-sm text-muted-foreground">
                    {resolvePlanDisplayBullets(
                      {
                        slug: plan.slug,
                        name: plan.name,
                        level: plan.level,
                        maxContextTokens: plan.maxContextTokens,
                        memoryBudgetTokens: plan.memoryBudgetTokens,
                        memoryDepthName: plan.memoryDepthName,
                        memoryDepthDescription: plan.memoryDepthDescription,
                        maxMessagesPerDay: plan.maxMessagesPerDay,
                        featureBullets: plan.featureBullets,
                      },
                      baselineTokens
                    ).map((bullet) => (
                      <li key={bullet}>· {bullet}</li>
                    ))}
                  </ul>
                </GlowCard>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              {page.competitorName}
            </h3>
            <div className={cn("grid gap-4", competitorGrid)}>
              {page.competitorPricing.map((tier) => (
                <CompetitorTierCard key={tier.name} tier={tier} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
