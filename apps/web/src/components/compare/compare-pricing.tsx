import { BRAND_NAME } from "@kawaii/core/config/brand";
import { formatPlanPrice } from "@kawaii/core/billing/format-plan-price";
import {
  getPlanMarketingBullets,
  type MarketingPlanContext,
} from "@kawaii/core/marketing/plan-benefits";
import { listActivePlans } from "@kawaii/core/subscriptions/plans";
import type { ComparePage } from "@kawaii/core/marketing/compare";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface ComparePricingProps {
  page: ComparePage;
  planContext: MarketingPlanContext;
}

export async function ComparePricing({ page, planContext }: ComparePricingProps) {
  const plans = await listActivePlans();
  const baselineTokens = planContext.freePlan.maxContextTokens;

  return (
    <section aria-labelledby="pricing-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 id="pricing-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Pricing showdown
          </h2>
          <p className="mt-4 text-muted-foreground">{page.pricingNote}</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-violet-400">
              {BRAND_NAME}
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              {plans.map((plan) => (
                <GlowCard
                  key={plan.slug}
                  className={cn(plan.slug === "pro" && "ring-1 ring-violet-500/40")}
                  innerClassName="flex h-full flex-col p-5"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="font-semibold">{plan.name}</span>
                    {plan.slug === "pro" ? <Badge>Best value</Badge> : null}
                  </div>
                  <p className="text-2xl font-bold text-gradient">
                    {formatPlanPrice(plan.priceCents, plan.billingInterval)}
                  </p>
                  <Separator className="my-4 bg-border/50" />
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {getPlanMarketingBullets(
                      {
                        slug: plan.slug,
                        name: plan.name,
                        level: plan.level,
                        maxContextTokens: plan.maxContextTokens,
                        maxMessagesPerDay: plan.maxMessagesPerDay,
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
            <div className="grid gap-4">
              {page.competitorPricing.map((tier) => (
                <Card
                  key={tier.name}
                  className={cn(
                    "border-border/50 bg-card/30 p-5",
                    tier.highlighted && "ring-1 ring-border"
                  )}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold">{tier.name}</span>
                    {tier.highlighted ? (
                      <Badge variant="outline" className="text-muted-foreground">
                        Popular
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-xl font-bold">{tier.price}</p>
                  <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                    {tier.bullets.map((bullet) => (
                      <li key={bullet}>· {bullet}</li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
