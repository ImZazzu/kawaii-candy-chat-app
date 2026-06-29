"use client";

import Link from "next/link";
import { DISCOVER_MINE, discoverCharacterPath } from "@kawaii/core/navigation/paths";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";

export interface CreatorCharacterStat {
  id: string;
  name: string;
  visibility: string;
  likes: number;
  chats: number;
  tips: number;
}

interface CreatorStatsPanelProps {
  tipsReceivedCredits: number;
  tipCount: number;
  totalChats: number;
  characters: CreatorCharacterStat[];
}

export function CreatorStatsPanel({
  tipsReceivedCredits,
  tipCount,
  totalChats,
  characters,
}: CreatorStatsPanelProps) {
  if (characters.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Creator stats</h2>
        <Link href={DISCOVER_MINE} className="text-sm text-muted-foreground hover:text-foreground">
          All characters
        </Link>
      </div>
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <GlowCard className="p-4">
          <p className="text-sm text-muted-foreground">Tips received</p>
          <p className="mt-1 text-2xl font-bold">{tipsReceivedCredits.toLocaleString()} credits</p>
          <p className="text-xs text-muted-foreground">{tipCount} tips</p>
        </GlowCard>
        <GlowCard className="p-4">
          <p className="text-sm text-muted-foreground">Total chats</p>
          <p className="mt-1 text-2xl font-bold">{totalChats.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Across your characters</p>
        </GlowCard>
        <GlowCard className="p-4">
          <p className="text-sm text-muted-foreground">Public characters</p>
          <p className="mt-1 text-2xl font-bold">
            {characters.filter((c) => c.visibility === "public").length}
          </p>
          <p className="text-xs text-muted-foreground">Visible in discover</p>
        </GlowCard>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {characters.slice(0, 4).map((character) => (
          <GlowCard key={character.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <Link
                href={discoverCharacterPath(character.id)}
                className="font-medium hover:underline"
              >
                {character.name}
              </Link>
              <Badge variant="outline" className="capitalize">
                {character.visibility}
              </Badge>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {character.chats.toLocaleString()} chats · {character.likes.toLocaleString()} likes ·{" "}
              {character.tips.toLocaleString()} tips
            </p>
          </GlowCard>
        ))}
      </div>
    </section>
  );
}
