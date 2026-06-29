import Link from "next/link";
import { GlowCard } from "@/components/glow-card";

interface StatsCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  href?: string;
}

export function StatsCard({ label, value, subtext, href }: StatsCardProps) {
  const card = (
    <GlowCard className={`p-5 ${href ? "transition-base hover:-translate-y-0.5 hover:bg-card/90" : ""}`}>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      {subtext && <p className="mt-1 text-xs text-muted-foreground">{subtext}</p>}
    </GlowCard>
  );

  if (href) {
    return <Link href={href}>{card}</Link>;
  }

  return card;
}
