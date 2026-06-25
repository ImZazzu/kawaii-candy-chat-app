"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PlanComparison, BillingPlan } from "@/components/billing/plan-comparison";
import { CreditsBalanceCard } from "@/components/billing/credits-balance-card";
import { TopUpComparison, TopUpPack } from "@/components/billing/top-up-comparison";
import { TopUpDialog } from "@/components/billing/top-up-dialog";
import { SubscribeDialog } from "@/components/billing/subscribe-dialog";
import {
  ChangePlanDialog,
  type PlanChangeDirection,
} from "@/components/billing/change-plan-dialog";
import { GlowCard } from "@/components/glow-card";
import { PaymentFailedBanner } from "@/components/billing/payment-failed-banner";
import { preloadStripe } from "@/components/billing/stripe-provider";

export interface UpgradeOverview {
  credits: number;
  currentPlan: { slug: string; name: string; level: number };
  hasActiveStripeSubscription: boolean;
  isPaidMember: boolean;
  subscription: {
    currentPeriodEnd: string | null;
    pendingPlanSlug: string | null;
  } | null;
  showPaymentFailedBanner: boolean;
  plans: BillingPlan[];
  topUpPacks: TopUpPack[];
}

interface UpgradeClientProps {
  initialData: UpgradeOverview;
}

export function UpgradeClient({ initialData }: UpgradeClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState(initialData);
  const [subscribePlan, setSubscribePlan] = useState<BillingPlan | null>(null);
  const [changePlan, setChangePlan] = useState<BillingPlan | null>(null);
  const [changeDirection, setChangeDirection] = useState<PlanChangeDirection | null>(null);
  const [topUpPack, setTopUpPack] = useState<TopUpPack | null>(null);
  const [preparingTopUpSlug, setPreparingTopUpSlug] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    preloadStripe();
  }, []);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  useEffect(() => {
    if (searchParams.get("success") === "1") {
      setSuccessMessage("Payment successful. Your account will update shortly.");
      router.replace("/upgrade", { scroll: false });
    }
  }, [searchParams, router]);

  function handleRefresh(message: string) {
    setSuccessMessage(message);
    router.refresh();
  }

  function handleUpgrade(planSlug: string) {
    const plan = data.plans.find((p) => p.slug === planSlug) ?? null;
    if (!plan) return;
    setSubscribePlan(plan);
  }

  function handleChangePlan(planSlug: string) {
    const plan = data.plans.find((p) => p.slug === planSlug) ?? null;
    if (!plan) return;

    const direction: PlanChangeDirection =
      plan.level > data.currentPlan.level ? "upgrade" : "downgrade";
    setChangePlan(plan);
    setChangeDirection(direction);
  }

  function handleTopUp(packSlug: string) {
    const pack = data.topUpPacks.find((p) => p.slug === packSlug) ?? null;
    if (!pack) return;
    setTopUpPack(pack);
  }

  const loadingSlug =
    subscribePlan?.slug ?? changePlan?.slug ?? topUpPack?.slug ?? null;

  return (
    <div className="w-full min-w-0 space-y-8">
      {data.showPaymentFailedBanner && <PaymentFailedBanner />}
      {successMessage && (
        <GlowCard className="border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
          {successMessage}
        </GlowCard>
      )}

      <CreditsBalanceCard credits={data.credits} />

      <section>
        <h2 className="mb-4 text-xl font-semibold">Available Plans</h2>
        <PlanComparison
          plans={data.plans}
          currentLevel={data.currentPlan.level}
          loadingSlug={loadingSlug}
          hasActiveSubscription={data.hasActiveStripeSubscription}
          isPaidMember={data.isPaidMember}
          pendingPlanSlug={data.subscription?.pendingPlanSlug}
          onUpgrade={handleUpgrade}
          onChangePlan={handleChangePlan}
        />
      </section>

      <section id="credits">
        <h2 className="mb-4 text-xl font-semibold">Top Up Credits</h2>
        <TopUpComparison
          packs={data.topUpPacks}
          loadingSlug={preparingTopUpSlug}
          onPurchase={handleTopUp}
        />
      </section>

      <SubscribeDialog
        plan={subscribePlan}
        open={subscribePlan !== null}
        onOpenChange={(open) => {
          if (!open) setSubscribePlan(null);
        }}
        onSuccess={(message) => handleRefresh(message)}
      />

      <ChangePlanDialog
        plan={changePlan}
        direction={changeDirection}
        currentPlanName={data.currentPlan.name}
        periodEnd={data.subscription?.currentPeriodEnd ?? null}
        open={changePlan !== null}
        onOpenChange={(open) => {
          if (!open) {
            setChangePlan(null);
            setChangeDirection(null);
          }
        }}
        onSuccess={(message) => {
          setChangePlan(null);
          setChangeDirection(null);
          handleRefresh(message);
        }}
      />

      <TopUpDialog
        pack={topUpPack}
        open={topUpPack !== null}
        onOpenChange={(open) => {
          if (!open) setTopUpPack(null);
        }}
        onPreparingChange={setPreparingTopUpSlug}
        onSuccess={(message) => handleRefresh(message)}
      />
    </div>
  );
}
