"use client";

import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatPlanPrice } from "@/lib/billing/format-plan-price";

export interface BillingPlan {
  slug: string;
  name: string;
  description: string | null;
  level: number;
  priceCents: number | null;
  billingInterval: string | null;
  maxContextMessages: number;
  creditsIncluded: number;
  isCurrent: boolean;
  purchasable: boolean;
}

interface PlanComparisonProps {
  plans: BillingPlan[];
  currentLevel: number;
  loadingSlug: string | null;
  onUpgrade: (slug: string) => void;
}

export function PlanComparison({
  plans,
  currentLevel,
  loadingSlug,
  onUpgrade,
}: PlanComparisonProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {plans.map((plan) => {
        const isUpgrade = plan.level > currentLevel && plan.purchasable;
        const isDowngrade = plan.level < currentLevel;

        return (
          <GlowCard
            key={plan.slug}
            className={cn(
              "flex min-w-0 flex-col p-6",
              plan.isCurrent && "ring-1 ring-violet-500/50"
            )}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              {plan.isCurrent && <Badge>Current</Badge>}
            </div>
            <p className="text-2xl font-bold text-gradient">
              {formatPlanPrice(plan.priceCents, plan.billingInterval)}
            </p>
            {plan.description && (
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{plan.description}</p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">Access level {plan.level}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Up to {plan.maxContextMessages} messages of chat memory
            </p>
            {plan.creditsIncluded > 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                {plan.creditsIncluded.toLocaleString()} credits per billing period
              </p>
            )}
            <div className="mt-6">
              {plan.isCurrent ? (
                <Button className="w-full" variant="outline" disabled>
                  Current Plan
                </Button>
              ) : isUpgrade ? (
                <Button
                  className="w-full"
                  onClick={() => onUpgrade(plan.slug)}
                  disabled={loadingSlug !== null}
                >
                  {loadingSlug === plan.slug ? "Opening..." : `Upgrade to ${plan.name}`}
                </Button>
              ) : isDowngrade ? (
                <Button className="w-full" variant="outline" disabled>
                  Included in your plan
                </Button>
              ) : !plan.purchasable ? (
                <Button className="w-full" variant="outline" disabled>
                  Not available
                </Button>
              ) : null}
            </div>
          </GlowCard>
        );
      })}
    </div>
  );
}
