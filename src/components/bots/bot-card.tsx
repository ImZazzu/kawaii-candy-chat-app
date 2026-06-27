import Link from "next/link";
import { ArrowRight, Heart, MessageSquare } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { UserProfileLink } from "@/components/shared/user-profile-link";
import { BotCoverImage } from "@/components/bots/bot-cover-image";
import { StatPill } from "@/components/shared/stat-pill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { discoverBotPath } from "@/lib/discover/paths";
import { cn } from "@/lib/utils";

export interface BotCardData {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  visibility?: string;
  tags?: string[];
  creator?: { id: string; name: string | null; handle?: string | null } | null;
  _count?: { likes: number; conversations: number };
}

interface BotCardProps {
  bot: BotCardData;
  variant?: "default" | "compact";
  showChatButton?: boolean;
  showCreator?: boolean;
  className?: string;
}

export function BotCard({
  bot,
  variant = "default",
  showChatButton = true,
  showCreator = true,
  className,
}: BotCardProps) {
  const isCompact = variant === "compact";
  const likes = bot._count?.likes ?? 0;
  const chats = bot._count?.conversations ?? 0;
  const tags = bot.tags ?? [];
  const botHref = discoverBotPath(bot.id);

  return (
    <GlowCard className={cn("group flex h-full flex-col", isCompact ? "p-3" : "p-4", className)}>
      <div className="flex flex-1 flex-col">
        <Link href={botHref} className="flex flex-col outline-none">
          <h3
            className={cn(
              "mb-2 truncate font-semibold leading-tight",
              isCompact ? "text-sm" : "text-base"
            )}
          >
            {bot.name}
          </h3>

          <BotCoverImage
            name={bot.name}
            imageUrl={bot.imageUrl}
            aspectClass={isCompact ? "aspect-square max-h-32" : "aspect-[4/5]"}
            className="mb-3"
          />

          {!isCompact && (
            <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
              {bot.description || "No description provided."}
            </p>
          )}
        </Link>

        {showCreator && bot.creator && (
          <p className="mb-2 truncate text-xs text-muted-foreground">
            by{" "}
            <UserProfileLink
              handle={bot.creator.handle}
              name={bot.creator.name}
              className="text-muted-foreground"
            />
          </p>
        )}

        <Link href={botHref} className="outline-none">
          <div className={cn("flex flex-wrap gap-1.5", isCompact ? "mb-2" : "mb-3")}>
            {bot.visibility && (
              <Badge variant="outline" className="text-[10px] capitalize">
                {bot.visibility}
              </Badge>
            )}
            {tags.slice(0, isCompact ? 2 : 3).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-violet-600/10 text-[10px] text-violet-200 capitalize"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </Link>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-3">
        <div className="flex items-center gap-2">
          <StatPill icon={Heart} value={likes} />
          <StatPill icon={MessageSquare} value={chats} />
        </div>
        {showChatButton && (
          <Button size="sm" variant="outline" className="h-8 gap-1" asChild>
            <Link href={botHref}>
              Chat
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        )}
      </div>
    </GlowCard>
  );
}
