import { GlowCard } from "@/components/glow-card";
import { cn } from "@/lib/utils";

interface AdminEntityCardProps {
  title: string;
  subtitle?: string;
  badges?: React.ReactNode;
  meta?: { label: string; value: React.ReactNode }[];
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function AdminEntityCard({
  title,
  subtitle,
  badges,
  meta,
  actions,
  children,
  className,
}: AdminEntityCardProps) {
  return (
    <GlowCard className={cn("p-4", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{title}</h3>
            {badges}
          </div>
          {subtitle ? (
            <p className="mt-1 truncate text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
          {meta && meta.length > 0 ? (
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
              {meta.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-muted-foreground">{item.label}</dt>
                  <dd className="font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {children}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
        ) : null}
      </div>
    </GlowCard>
  );
}
