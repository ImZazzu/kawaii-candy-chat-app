import Link from "next/link";
import { BookOpen } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { cn } from "@/lib/utils";

interface FormSectionProps {
  title: string;
  description?: string;
  guideHref?: string;
  guideLabel?: string;
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "plain";
}

export function FormSection({
  title,
  description,
  guideHref,
  guideLabel,
  children,
  className,
  variant = "default",
}: FormSectionProps) {
  const content = (
    <>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {guideHref ? (
          <Link
            href={guideHref}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-300 transition-colors hover:text-violet-200"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {guideLabel ?? "Read guide"}
          </Link>
        ) : null}
      </div>
      <div className="space-y-4">{children}</div>
    </>
  );

  if (variant === "plain") {
    return (
      <section className={cn("rounded-xl border border-border/50 bg-card/40 p-6", className)}>
        {content}
      </section>
    );
  }

  return <GlowCard className={cn("p-6", className)}>{content}</GlowCard>;
}
