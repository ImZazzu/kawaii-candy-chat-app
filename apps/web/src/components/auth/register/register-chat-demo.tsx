"use client";

import { useEffect, useState } from "react";
import { GlowCard } from "@/components/glow-card";
import { CharacterAvatar } from "@/components/shared/character-avatar";
import { cn } from "@/lib/utils";

const demoMessages = [
  { role: "user" as const, text: "Who are you, really?" },
  {
    role: "assistant" as const,
    text: "*adjusts her cloak, eyes glinting* I am Vesper — keeper of the midnight library.",
  },
  { role: "user" as const, text: "Tell me about the lost kingdom." },
  {
    role: "assistant" as const,
    text: "The kingdom didn't fall. It was hidden — folded between pages no mortal was meant to read.",
  },
];

export function RegisterChatDemo() {
  const [visibleCount, setVisibleCount] = useState(0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (visibleCount >= demoMessages.length) {
      const resetTimer = setTimeout(() => {
        setVisibleCount(0);
        setTyping(false);
      }, 4000);
      return () => clearTimeout(resetTimer);
    }

    setTyping(true);
    const timer = setTimeout(() => {
      setVisibleCount((count) => count + 1);
      setTyping(false);
    }, visibleCount === 0 ? 600 : 1400);

    return () => clearTimeout(timer);
  }, [visibleCount]);

  return (
    <GlowCard className="p-0">
      <div className="border-b border-border/50 px-4 py-3">
        <div className="flex items-center gap-3">
          <CharacterAvatar name="Vesper" size="sm" />
          <div>
            <p className="text-sm font-semibold">Vesper</p>
            <p className="text-xs text-muted-foreground">Keeper of the midnight library</p>
          </div>
        </div>
      </div>
      <div className="min-h-[200px] space-y-3 p-4">
        {demoMessages.slice(0, visibleCount).map((message, index) => (
          <div
            key={index}
            className={cn(
              "max-w-[85%] animate-fade-up rounded-2xl px-4 py-2 text-sm",
              message.role === "user"
                ? "ml-auto rounded-br-md bg-violet-600/20"
                : "mr-auto rounded-bl-md bg-muted/60 text-muted-foreground"
            )}
          >
            {message.text}
          </div>
        ))}
        {typing && (
          <div className="mr-auto flex max-w-[85%] items-center gap-1 rounded-2xl rounded-bl-md bg-muted/60 px-4 py-3">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400 [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400 [animation-delay:300ms]" />
          </div>
        )}
      </div>
    </GlowCard>
  );
}
