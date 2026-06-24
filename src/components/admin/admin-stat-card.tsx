import { GlowCard } from "@/components/glow-card";
import type { LucideIcon } from "lucide-react";

interface AdminStatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: LucideIcon;
}

export function AdminStatCard({ label, value, subtext, icon: Icon }: AdminStatCardProps) {
  return (
    <GlowCard className="p-5">
      <div className="flex items-start gap-3">
        {Icon ? <Icon className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" /> : null}
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          {subtext ? <p className="mt-1 text-xs text-muted-foreground">{subtext}</p> : null}
        </div>
      </div>
    </GlowCard>
  );
}
