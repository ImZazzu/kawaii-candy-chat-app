"use client";

import { formatPersonaForPrompt } from "@kawaii/core/persona/prompt";
import { GlowCard } from "@/components/glow-card";

export interface PersonaPreviewValues {
  name: string;
  appearance: string;
  personality: string;
  background?: string;
  speakingStyle?: string;
  pronouns?: string;
}

interface PersonaPreviewProps {
  values: PersonaPreviewValues;
}

export function PersonaPreview({ values }: PersonaPreviewProps) {
  const canPreview = values.name.trim() && values.appearance.trim() && values.personality.trim();

  return (
    <GlowCard className="p-4">
      <h3 className="mb-2 text-sm font-semibold text-violet-300">How the AI sees you</h3>
      <p className="mb-3 text-xs text-muted-foreground">
        This text is injected into every chat where this persona is active.
      </p>
      <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg border border-border/60 bg-muted/20 p-3 font-mono text-xs leading-relaxed text-muted-foreground">
        {canPreview
          ? formatPersonaForPrompt({
              name: values.name,
              appearance: values.appearance,
              personality: values.personality,
              background: values.background,
              speakingStyle: values.speakingStyle,
              pronouns: values.pronouns,
            })
          : "Fill in name, appearance, and personality to preview your persona prompt."}
      </pre>
    </GlowCard>
  );
}
