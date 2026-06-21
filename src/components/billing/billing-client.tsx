"use client";

import { useState } from "react";
import { CurrentPlan } from "@/components/billing/current-plan";
import { PlanComparison, BillingPlan } from "@/components/billing/plan-comparison";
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
  success?: boolean;
  canceled?: boolean;
}

export function BillingClient({ initialData, success, canceled }: BillingClientProps) {
  const [data] = useState(initialData);
  const [loadingSlug, setLoadingSlug] = useState<string | null>(null);
  const [managing, setManaging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpgrade(planSlug: string) {
    setLoadingSlug(planSlug);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Checkout failed");
      window.location.href = result.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
      setLoadingSlug(null);
    }
  }

  async function handleManage() {
    setManaging(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Could not open billing portal");
      window.location.href = result.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Portal failed");
      setManaging(false);
    }
  }

  return (
    <div className="space-y-8 w-full min-w-0">
      {success && (
        <GlowCard className="border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
          Payment successful. Your plan will update shortly once confirmed.
        </GlowCard>
      )}
      {canceled && (
        <GlowCard className="border-yellow-500/30 bg-yellow-500/10 p-4 text-sm text-yellow-200">
          Checkout was canceled. No changes were made.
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
        onManage={handleManage}
        managing={managing}
      />

      <section>
        <h2 className="mb-4 text-xl font-semibold">Available Plans</h2>
        <PlanComparison
          plans={data.plans}
          currentLevel={data.currentPlan.level}
          loadingSlug={loadingSlug}
          onUpgrade={handleUpgrade}
        />
      </section>
    </div>
  );
}
