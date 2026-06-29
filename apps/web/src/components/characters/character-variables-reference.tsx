"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { VARIABLE_GROUPS, getVariablesByGroup } from "@kawaii/core/chat/variables";

function CopyTokenButton({ token }: { token: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-7 w-7 shrink-0"
      onClick={handleCopy}
      aria-label={`Copy ${token}`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  );
}

export function CharacterVariablesReference() {
  return (
    <GlowCard className="space-y-4 p-4">
      <div>
        <h3 className="text-sm font-semibold text-violet-300">Variables reference</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Use these tokens in system prompt, rules, example dialogues, and chat custom instructions.
          Values come from your character and the user&apos;s active persona at send time—not account
          profile fields.
        </p>
        <p className="mt-2 rounded-md border border-border/60 bg-muted/20 px-3 py-2 font-mono text-xs text-muted-foreground">
          Always call {"{{user}}"} by name. Use {"{{persona_pronouns}}"} pronouns.
        </p>
      </div>

      {VARIABLE_GROUPS.map((group) => (
        <div key={group.id} className="space-y-2">
          <h4 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {group.title}
          </h4>
          <ul className="space-y-2">
            {getVariablesByGroup(group.id).map((definition) => (
              <li
                key={definition.key}
                className="flex items-start gap-2 rounded-md border border-border/50 bg-background/40 px-2 py-1.5"
              >
                <code className="shrink-0 font-mono text-xs text-violet-200">{definition.token}</code>
                <span className="min-w-0 flex-1 text-xs text-muted-foreground">
                  {definition.description}
                </span>
                <CopyTokenButton token={definition.token} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </GlowCard>
  );
}
