"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PlanComparison, BillingPlan } from "@/components/billing/plan-comparison";
import { CreditsBalanceCard } from "@/components/billing/credits-balance-card";
import { TopUpComparison, TopUpPack } from "@/components/billing/top-up-comparison";
import { TopUpDialog } from "@/components/billing/top-up-dialog";
import { SubscribeDialog } from "@/components/billing/subscribe-dialog";
import { GlowCard } from "@/components/glow-card";

export interface UpgradeOverview {
  credits: number;
  currentPlan: { slug: string; name: string; level: number };
  plans: BillingPlan[];
  topUpPacks: TopUpPack[];
}

interface UpgradeClientProps {
  initialData: UpgradeOverview;
}

export function UpgradeClient({ initialData }: UpgradeClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data] = useState(initialData);
  const [subscribePlan, setSubscribePlan] = useState<BillingPlan | null>(null);
  const [topUpPack, setTopUpPack] = useState<TopUpPack | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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

  function handleTopUp(packSlug: string) {
    const pack = data.topUpPacks.find((p) => p.slug === packSlug) ?? null;
    if (!pack) return;
    setTopUpPack(pack);
  }

  return (
    <div className="w-full min-w-0 space-y-8">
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
          loadingSlug={subscribePlan?.slug ?? topUpPack?.slug ?? null}
          onUpgrade={handleUpgrade}
        />
      </section>

      <section id="credits">
        <h2 className="mb-4 text-xl font-semibold">Top Up Credits</h2>
        <TopUpComparison
          packs={data.topUpPacks}
          loadingSlug={topUpPack?.slug ?? null}
          onPurchase={handleTopUp}
        />
      </section>

      <SubscribeDialog
        plan={subscribePlan}
        open={subscribePlan !== null}
        onOpenChange={(open) => {
          if (!open) setSubscribePlan(null);
        }}
        onSuccess={() =>
          handleRefresh("Payment successful. Your plan will update shortly once confirmed.")
        }
      />

      <TopUpDialog
        pack={topUpPack}
        open={topUpPack !== null}
        onOpenChange={(open) => {
          if (!open) setTopUpPack(null);
        }}
        onSuccess={() => handleRefresh("Payment successful. Credits will appear shortly.")}
      />
    </div>
  );
}
