"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CurrentPlan } from "@/components/billing/current-plan";
import { PlanComparison, BillingPlan } from "@/components/billing/plan-comparison";
import { SubscribeDialog } from "@/components/billing/subscribe-dialog";
import { PaymentMethodDialog } from "@/components/billing/payment-method-dialog";
import { GlowCard } from "@/components/glow-card";

interface BillingOverview {
  currentPlan: { slug: string; name: string; level: number };
  subscription: {
    status: string;
    planSlug: string;
    currentPeriodEnd: string | null;
    cancelAtPeriodEnd: boolean;
  } | null;
  canUpgrade: boolean;
  plans: BillingPlan[];
}

interface BillingClientProps {
  initialData: BillingOverview;
}

export function BillingClient({ initialData }: BillingClientProps) {
  const router = useRouter();
  const [data] = useState(initialData);
  const [subscribePlan, setSubscribePlan] = useState<BillingPlan | null>(null);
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

  return (
    <div className="space-y-8 w-full min-w-0">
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
          loadingSlug={subscribePlan?.slug ?? null}
          onUpgrade={handleUpgrade}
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

      <PaymentMethodDialog
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        onSuccess={() => handleBillingRefresh("Payment method updated.")}
      />
    </div>
  );
}
