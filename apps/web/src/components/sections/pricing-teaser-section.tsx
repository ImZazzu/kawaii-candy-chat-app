import Link from "next/link";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";
import { formatPlanPrice } from "@kawaii/core/billing/format-plan-price";
import { resolvePlanDisplayBullets } from "@kawaii/core/marketing/plan-benefits-core";
import { listActivePlans } from "@kawaii/core/subscriptions/plans";
import { cn } from "@/lib/utils";

function planGridClass(count: number): string {
  if (count >= 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  if (count === 2) return "grid-cols-1 sm:grid-cols-2";
  return "grid-cols-1";
}

export async function PricingTeaserSection() {
  await connection();

  const plans = await listActivePlans();
  const freePlan =
    plans.find((plan) => plan.isDefault) ?? plans.find((plan) => plan.level === 0) ?? plans[0];
  const baselineTokens = freePlan?.maxContextTokens ?? 0;

  return (
    <section aria-labelledby="pricing-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 id="pricing-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Start free. Upgrade when you need more.
          </h2>
          <p className="mt-4 text-muted-foreground">
            No credit card required to sign up. Upgrade for more models and longer chat memory.
          </p>
        </div>

        <div className={cn("grid gap-6", planGridClass(plans.length))}>
          {plans.map((plan) => (
            <GlowCard
              key={plan.slug}
              className={plan.slug === "pro" ? "ring-1 ring-violet-500/40" : undefined}
            >
              <div className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xl font-bold">{plan.name}</h3>
                  {plan.slug === "pro" ? <Badge>Popular</Badge> : null}
                </div>
                <p className="text-3xl font-bold text-gradient">
                  {formatPlanPrice(plan.priceCents, plan.billingInterval)}
                </p>
                {plan.description ? (
                  <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                ) : null}
                <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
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
