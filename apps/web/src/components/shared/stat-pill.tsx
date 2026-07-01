import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatPillProps {
  icon: LucideIcon;
  value: number;
  label?: string;
  className?: string;
}

export function StatPill({ icon: Icon, value, label, className }: StatPillProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 rounded-full border-border/60 bg-muted/40 px-2.5 py-1 text-xs font-normal text-muted-foreground",
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="font-medium text-foreground">{value}</span>
      {label ? <span>{label}</span> : null}
    </Badge>
  );
}
