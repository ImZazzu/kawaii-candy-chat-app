import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getBillingOverview } from "@kawaii/core/billing/service";
import { UpgradeClient } from "@/components/billing/upgrade-client";
import { GradientText } from "@/components/gradient-text";

export default async function UpgradePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const overview = await getBillingOverview(session.user.id);

  const initialData = {
    credits: overview.credits,
    currentPlan: overview.currentPlan,
    hasActiveStripeSubscription: overview.hasActiveStripeSubscription,
    isPaidMember: overview.isPaidMember,
    subscription: overview.subscription
      ? {
          currentPeriodEnd: overview.subscription.currentPeriodEnd?.toISOString() ?? null,
          pendingPlanSlug: overview.subscription.pendingPlanSlug,
        }
      : null,
    showPaymentFailedBanner: overview.showPaymentFailedBanner,
    plans: overview.plans,
    topUpPacks: overview.topUpPacks,
  };

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            <GradientText as="span">Upgrade</GradientText>
          </h1>
          <p className="mt-2 text-muted-foreground">
            Compare plans, unlock more models, and top up credits for tips.
          </p>
        </div>
        <Suspense fallback={null}>
          <UpgradeClient initialData={initialData} />
        </Suspense>
      </div>
    </main>
  );
}
