import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

interface GlowCardProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}

export function GlowCard({ children, className, innerClassName }: GlowCardProps) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden border border-violet-500/15 bg-card/80 backdrop-blur-sm glow-violet transition-base card-hover",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-fuchsia-500/5" />
      <div className={cn("relative z-10", innerClassName)}>{children}</div>
    </Card>
  );
}
