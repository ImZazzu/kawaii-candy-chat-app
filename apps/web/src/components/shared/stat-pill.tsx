import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatPillProps {
  icon: LucideIcon;
  value: number;
  label?: string;
  className?: string;
}

export function StatPill({ icon: Icon, value, label, className }: StatPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground",
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="font-medium text-foreground">{value}</span>
      {label && <span>{label}</span>}
    </span>
  );
}
