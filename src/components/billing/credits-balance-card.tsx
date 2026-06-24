import { GlowCard } from "@/components/glow-card";

interface CreditsBalanceCardProps {
  credits: number;
}

export function CreditsBalanceCard({ credits }: CreditsBalanceCardProps) {
  return (
    <GlowCard className="p-6">
      <p className="text-sm text-muted-foreground">Your credits</p>
      <p className="mt-1 text-4xl font-bold text-gradient">{credits.toLocaleString()}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        Use credits to tip creators. Top up below or earn credits with your subscription plan.
      </p>
    </GlowCard>
  );
}
