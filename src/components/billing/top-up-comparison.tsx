"use client";

import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";

export interface TopUpPack {
  slug: string;
  name: string;
  description: string | null;
  credits: number;
  priceCents: number;
}

interface TopUpComparisonProps {
  packs: TopUpPack[];
  loadingSlug: string | null;
  onPurchase: (slug: string) => void;
}

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function TopUpComparison({ packs, loadingSlug, onPurchase }: TopUpComparisonProps) {
  if (packs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No credit top-up packs are available right now.</p>
    );
  }

  return (
    <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {packs.map((pack) => (
        <GlowCard key={pack.slug} className="h-full" innerClassName="flex h-full flex-col p-6">
          <h3 className="text-lg font-semibold">{pack.name}</h3>
          <p className="mt-2 text-2xl font-bold text-gradient">{pack.credits.toLocaleString()} credits</p>
          <p className="mt-1 text-sm text-muted-foreground">{formatPrice(pack.priceCents)} one-time</p>
          <div className="mt-3 flex flex-1 flex-col">
            {pack.description && (
              <p className="text-sm text-muted-foreground">{pack.description}</p>
            )}
          </div>
          <div className="mt-auto pt-6">
            <Button
              className="w-full"
              variant="outline"
              onClick={() => onPurchase(pack.slug)}
              disabled={loadingSlug !== null}
            >
              {loadingSlug === pack.slug ? "Opening..." : "Buy"}
            </Button>
          </div>
        </GlowCard>
      ))}
    </div>
  );
}
