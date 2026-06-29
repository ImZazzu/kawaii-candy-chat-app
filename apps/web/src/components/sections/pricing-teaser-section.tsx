import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";
import { formatPlanPrice } from "@kawaii/core/billing/format-plan-price";
import { getMarketingPlanContext, getPlanMarketingBullets } from "@kawaii/core/marketing/plan-benefits";
import { listActivePlans } from "@kawaii/core/subscriptions/plans";

export async function PricingTeaserSection() {
  const [plans, planContext] = await Promise.all([listActivePlans(), getMarketingPlanContext()]);
  const teaserPlans = plans.filter((p) => p.level <= 1).slice(0, 2);
  const baselineTokens = planContext.freePlan.maxContextTokens;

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
          {teaserPlans.map((plan, index) => (
            <GlowCard
              key={plan.slug}
              className={index === 1 ? "ring-1 ring-violet-500/40" : undefined}
            >
              <div className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xl font-bold">{plan.name}</h3>
                  {index === 1 ? <Badge>Popular</Badge> : null}
                </div>
                <p className="text-3xl font-bold text-gradient">
                  {formatPlanPrice(plan.priceCents, plan.billingInterval)}
                </p>
                {plan.description ? (
                  <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                ) : null}
                <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
                  {getPlanMarketingBullets(
                    {
                      slug: plan.slug,
                      name: plan.name,
                      level: plan.level,
                      maxContextTokens: plan.maxContextTokens,
                      maxMessagesPerDay: plan.maxMessagesPerDay,
                    },
                    baselineTokens
                  ).map((item) => (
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
