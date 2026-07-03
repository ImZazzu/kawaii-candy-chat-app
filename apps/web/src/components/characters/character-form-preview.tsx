"use client";

import { useMemo } from "react";
import { substituteVariables, buildFirstMessageVariableContext } from "@kawaii/core/chat/variables";
import { parseOpeningMessages } from "@kawaii/core/chat/parse-example-dialogues";
import { substituteCharacterDisplayText } from "@kawaii/core/characters/display-text";
import { CharacterCard } from "@/components/characters/character-card";
import { GlowCard } from "@/components/glow-card";
import { cn } from "@/lib/utils";

interface CharacterFormPreviewProps {
  name: string;
  description: string;
  systemPrompt: string;
  rules: string;
  firstMessages: string;
  visibility: string;
  tags: string[];
  isNsfw?: boolean;
  imagePreviewUrl?: string | null;
  className?: string;
}

export function CharacterFormPreview({
  name,
  description,
  systemPrompt,
  rules,
  firstMessages,
  visibility,
  tags,
  isNsfw,
  imagePreviewUrl,
  className,
}: CharacterFormPreviewProps) {
  const displayName = name.trim() || "Untitled character";
  const cardDescription =
    substituteCharacterDisplayText(description, {
      name: displayName,
      description,
      systemPrompt,
      rules,
    }) || "No description yet.";

  const openingPreview = useMemo(() => {
    if (!firstMessages.trim()) {
      return "Add opening messages to preview the first chat greeting.";
    }

    const context = buildFirstMessageVariableContext(
      {
        name: displayName,
        description,
        systemPrompt,
        rules,
      },
      null
    );

    const messages = parseOpeningMessages(firstMessages);
    if (messages.length === 0) {
      return substituteVariables(firstMessages.trim(), context);
    }

    return messages
      .map((message) => substituteVariables(message.content, context))
      .join("\n\n");
  }, [description, displayName, firstMessages, rules, systemPrompt]);

  return (
    <div className={cn("space-y-4 lg:sticky lg:top-24", className)}>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Live preview
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          How your character appears on Discover.
        </p>
      </div>

      <CharacterCard
        character={{
          id: "preview",
          name: displayName,
          description: cardDescription,
          imageUrl: imagePreviewUrl,
          visibility,
          tags,
          isNsfw,
        }}
        showChatButton={false}
        showCreator={false}
        isLoggedIn={false}
      />

      <GlowCard className="p-4">
        <p className="text-xs font-semibold text-violet-300">Opening message preview</p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          Variables resolved with {"{{user}}"} → &quot;You&quot;
        </p>
        <pre className="mt-3 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-md border border-border/50 bg-muted/20 p-3 text-xs leading-relaxed text-muted-foreground">
          {openingPreview}
        </pre>
      </GlowCard>
    </div>
  );
}
