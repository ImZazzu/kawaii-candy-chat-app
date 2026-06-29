import Link from "next/link";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";

interface PaymentFailedBannerProps {
  onManageBilling?: () => void;
}

export function PaymentFailedBanner({ onManageBilling }: PaymentFailedBannerProps) {
  return (
    <GlowCard className="border-amber-500/30 bg-amber-500/10 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-amber-200">Your last payment failed</p>
          <p className="mt-1 text-sm text-amber-200/80">
            Your membership was moved to the free plan. Update your payment method and resubscribe to
            restore paid features.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          {onManageBilling ? (
            <Button variant="outline" size="sm" onClick={onManageBilling}>
              Manage billing
            </Button>
          ) : null}
          <Button size="sm" asChild>
            <Link href="/upgrade">Resubscribe</Link>
          </Button>
        </div>
      </div>
    </GlowCard>
  );
}
