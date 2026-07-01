"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { registerWelcomeBanner } from "@kawaii/core/marketing/register-copy";

interface WelcomeBannerProps {
  show: boolean;
}

export function WelcomeBanner({ show }: WelcomeBannerProps) {
  const [visible, setVisible] = useState(show);

  if (!visible) return null;

  return (
    <GlowCard className="mb-6 border-green-500/30 bg-green-500/10 p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm text-green-300">{registerWelcomeBanner}</p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 shrink-0 text-green-400 hover:text-green-300"
          onClick={() => setVisible(false)}
          aria-label="Dismiss welcome message"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </GlowCard>
  );
}
