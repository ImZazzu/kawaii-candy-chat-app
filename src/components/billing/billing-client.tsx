"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CurrentPlan } from "@/components/billing/current-plan";
import { PlanComparison, BillingPlan } from "@/components/billing/plan-comparison";
import { CreditsBalanceCard } from "@/components/billing/credits-balance-card";
import { TopUpComparison, TopUpPack } from "@/components/billing/top-up-comparison";
import { TopUpDialog } from "@/components/billing/top-up-dialog";
import { SubscribeDialog } from "@/components/billing/subscribe-dialog";
import { PaymentMethodDialog } from "@/components/billing/payment-method-dialog";
import { GlowCard } from "@/components/glow-card";

interface BillingOverview {
  credits: number;
  currentPlan: { slug: string; name: string; level: number };
  subscription: {
    status: string;
    planSlug: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  canUpgrade: boolean;
  plans: BillingPlan[];
  topUpPacks: TopUpPack[];
}

interface BillingClientProps {
  initialData: BillingOverview;
}

export function BillingClient({ initialData }: BillingClientProps) {
  const router = useRouter();
  const [data] = useState(initialData);
  const [subscribePlan, setSubscribePlan] = useState<BillingPlan | null>(null);
  const [topUpPack, setTopUpPack] = useState<TopUpPack | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function handleBillingRefresh(message: string) {
    setSuccessMessage(message);
    setError(null);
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
      {error && (
        <GlowCard className="border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </GlowCard>
      )}

      <CreditsBalanceCard credits={data.credits} />

      <CurrentPlan
        planName={data.currentPlan.name}
        planSlug={data.currentPlan.slug}
        subscription={data.subscription}
        onUpdatePaymentMethod={() => setPaymentDialogOpen(true)}
        onSubscriptionCanceled={() =>
          handleBillingRefresh("Subscription will cancel at the end of your billing period.")
        }
      />

      <section>
        <h2 className="mb-4 text-xl font-semibold">Available Plans</h2>
        <PlanComparison
          plans={data.plans}
          currentLevel={data.currentPlan.level}
          loadingSlug={subscribePlan?.slug ?? topUpPack?.slug ?? null}
          onUpgrade={handleUpgrade}
        />
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Top Up</h2>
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
          handleBillingRefresh(
            "Payment successful. Your plan will update shortly once confirmed."
          )
        }
      />

      <TopUpDialog
        pack={topUpPack}
        open={topUpPack !== null}
        onOpenChange={(open) => {
          if (!open) setTopUpPack(null);
        }}
        onSuccess={() =>
          handleBillingRefresh("Payment successful. Credits will appear shortly.")
        }
      />

      <PaymentMethodDialog
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        onSuccess={() => handleBillingRefresh("Payment method updated.")}
      />
    </div>
  );
}
