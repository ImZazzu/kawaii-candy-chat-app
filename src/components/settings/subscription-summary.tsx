import Link from "next/link";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SubscriptionSummaryProps {
  planName: string;
  planSlug: string;
  canUpgrade: boolean;
}

export function SubscriptionSummary({ planName, planSlug, canUpgrade }: SubscriptionSummaryProps) {
  return (
    <GlowCard className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Subscription</h2>
          <p className="mt-1 text-sm text-muted-foreground">Manage your plan and billing details.</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="font-medium">{planName}</span>
            <Badge variant="secondary">{planSlug}</Badge>
          </div>
        </div>
        <Button asChild variant={canUpgrade ? "default" : "outline"}>
          <Link href="/settings/billing">{canUpgrade ? "Upgrade plan" : "Manage billing"}</Link>
        </Button>
      </div>
    </GlowCard>
  );
}
