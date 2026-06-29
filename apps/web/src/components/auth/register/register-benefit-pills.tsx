"use client";

import { useEffect, useState } from "react";
import { registerBenefitPills } from "@kawaii/core/marketing/register-copy";
import { cn } from "@/lib/utils";

export function RegisterBenefitPills() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((index) => (index + 1) % registerBenefitPills.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-wrap gap-2" aria-live="polite">
      {registerBenefitPills.map((pill, index) => (
        <span
          key={pill}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium transition-all duration-300",
            index === activeIndex
              ? "border-violet-500/40 bg-violet-600/20 text-violet-200"
              : "border-border/50 bg-background/40 text-muted-foreground"
          )}
        >
          {pill}
        </span>
      ))}
    </div>
  );
}
