import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { CharacterAvatar } from "@/components/shared/character-avatar";
import { getProfilePath } from "@kawaii/core/user/handle";
import { cn } from "@/lib/utils";

interface CharacterCreatorCardProps {
  creator: {
    name: string | null;
    handle?: string | null;
  };
  className?: string;
}

export function CharacterCreatorCard({ creator, className }: CharacterCreatorCardProps) {
  const displayName = creator.name ?? "Anonymous";
  const hasHandle = Boolean(creator.handle);

  const content = (
    <div className="flex items-center gap-3">
      <CharacterAvatar name={displayName} size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
        {hasHandle ? (
          <p className="truncate font-mono text-xs text-violet-400">@{creator.handle}</p>
        ) : (
          <p className="text-xs text-muted-foreground">Profile unavailable</p>
        )}
      </div>
      {hasHandle && (
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-violet-300" />
      )}
    </div>
  );

  if (!hasHandle) {
    return (
      <GlowCard className={cn("p-4", className)}>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Creator
        </h3>
        {content}
      </GlowCard>
    );
  }

  return (
    <GlowCard
      className={cn(
        "group p-4 transition-colors hover:border-violet-500/30 hover:bg-violet-500/5",
        className
      )}
    >
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Creator
      </h3>
      <Link
        href={getProfilePath(creator.handle!)}
        className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50"
      >
        {content}
      </Link>
    </GlowCard>
  );
}
