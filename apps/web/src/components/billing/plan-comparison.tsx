"use client";

import Link from "next/link";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatPlanPrice } from "@kawaii/core/billing/format-plan-price";
import { resolvePlanDisplayBullets } from "@kawaii/core/marketing/plan-benefits-core";

export interface BillingPlan {
  slug: string;
  name: string;
  description: string | null;
  level: number;
  priceCents: number | null;
  billingInterval: string | null;
  maxContextTokens: number;
  memoryBudgetTokens?: number;
  memoryDepthName?: string | null;
  memoryDepthDescription?: string | null;
  maxMessagesPerDay: number;
  featureBullets: string[];
  creditsIncluded: number;
  isCurrent: boolean;
  purchasable: boolean;
}

interface PlanComparisonProps {
  plans: BillingPlan[];
  currentLevel: number;
  loadingSlug: string | null;
  hasActiveSubscription: boolean;
  isPaidMember: boolean;
  pendingPlanSlug?: string | null;
  onUpgrade: (slug: string) => void;
  onChangePlan: (slug: string) => void;
}

export function PlanComparison({
  plans,
  currentLevel,
  loadingSlug,
  hasActiveSubscription,
  isPaidMember,
  pendingPlanSlug,
  onUpgrade,
  onChangePlan,
}: PlanComparisonProps) {
  const freePlan = plans.find((plan) => plan.level === 0) ?? plans[0];
  const baselineTokens = freePlan?.maxContextTokens ?? 0;

  return (
    <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {plans.map((plan) => {
        const isUpgrade = plan.level > currentLevel && plan.purchasable;
        const isLowerPaidPlan = plan.level < currentLevel && plan.purchasable;
        const isFreePlan = plan.level === 0;
        const isPending = pendingPlanSlug === plan.slug;
        const bullets = resolvePlanDisplayBullets(
          {
            slug: plan.slug,
            name: plan.name,
            level: plan.level,
            maxContextTokens: plan.maxContextTokens,
            memoryBudgetTokens: plan.memoryBudgetTokens ?? plan.maxContextTokens,
            memoryDepthName: plan.memoryDepthName,
            memoryDepthDescription: plan.memoryDepthDescription,
            maxMessagesPerDay: plan.maxMessagesPerDay,
            featureBullets: plan.featureBullets,
          },
          baselineTokens
        );
        if (plan.creditsIncluded > 0) {
          bullets.push(`${plan.creditsIncluded.toLocaleString()} credits per billing period`);
        }

        return (
          <GlowCard
            key={plan.slug}
            className={cn("h-full", plan.isCurrent && "ring-1 ring-violet-500/50")}
            innerClassName="flex h-full flex-col p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <div className="flex gap-2">
                {isPending && <Badge variant="secondary">Scheduled</Badge>}
                {plan.isCurrent && <Badge>Current</Badge>}
              </div>
            </div>
            <p className="text-2xl font-bold text-gradient">
              {formatPlanPrice(plan.priceCents, plan.billingInterval)}
            </p>
            <div className="mt-2 flex flex-1 flex-col">
              {plan.description && (
                <p className="text-sm text-muted-foreground">{plan.description}</p>
              )}
              <ul className="mt-4 space-y-1 text-xs text-muted-foreground">
                {bullets.map((bullet) => (
                  <li key={bullet}>· {bullet}</li>
                ))}
              </ul>
            </div>
            <div className="mt-auto pt-6">
              {plan.isCurrent ? (
                <Button className="w-full" variant="outline" disabled>
                  Current plan
                </Button>
              ) : isUpgrade ? (
                <Button
                  className="w-full"
                  onClick={() =>
                    hasActiveSubscription ? onChangePlan(plan.slug) : onUpgrade(plan.slug)
                  }
                  disabled={loadingSlug !== null}
                >
                  {loadingSlug === plan.slug ? "Opening..." : `Upgrade to ${plan.name}`}
                </Button>
              ) : isLowerPaidPlan && hasActiveSubscription ? (
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => onChangePlan(plan.slug)}
                  disabled={loadingSlug !== null || isPending}
                >
                  {loadingSlug === plan.slug
                    ? "Opening..."
                    : isPending
                      ? "Switch scheduled"
                      : `Switch to ${plan.name}`}
                </Button>
              ) : isFreePlan && isPaidMember ? (
                <Button asChild className="w-full" variant="outline">
                  <Link href="/settings/billing">Cancel in billing settings</Link>
                </Button>
              ) : isLowerPaidPlan ? (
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
