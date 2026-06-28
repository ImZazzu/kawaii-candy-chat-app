import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { UserProfileLink } from "@/components/shared/user-profile-link";
import { BotCoverImage } from "@/components/bots/bot-cover-image";
import { BotLikeButton } from "@/components/bots/bot-like-button";
import { BotMetaLine, BotStatusBadges } from "@/components/bots/bot-meta-badges";
import { StatPill } from "@/components/shared/stat-pill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getVisibleTagCount, splitTagsForDisplay } from "@/lib/bot/card-meta";
import { discoverBotPath } from "@/lib/discover/paths";
import { cn } from "@/lib/utils";

export interface BotCardData {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  visibility?: string;
  tags?: string[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
  isFeatured?: boolean;
  likedByMe?: boolean;
  creator?: { id: string; name: string | null; handle?: string | null } | null;
  _count?: { likes: number; conversations: number; comments?: number };
}

interface BotCardProps {
  bot: BotCardData;
  variant?: "default" | "compact";
  showChatButton?: boolean;
  showCreator?: boolean;
  isLoggedIn?: boolean;
  className?: string;
}

export function BotCard({
  bot,
  variant = "default",
  showChatButton = true,
  showCreator = true,
  isLoggedIn = false,
  className,
}: BotCardProps) {
  const isCompact = variant === "compact";
  const likes = bot._count?.likes ?? 0;
  const chats = bot._count?.conversations ?? 0;
  const comments = bot._count?.comments ?? 0;
  const tags = bot.tags ?? [];
  const botHref = discoverBotPath(bot.id);
  const maxVisibleTags = getVisibleTagCount(isCompact);
  const { visible: visibleTags, overflow: tagOverflow } = splitTagsForDisplay(tags, maxVisibleTags);

  return (
    <GlowCard className={cn("group flex h-full flex-col", isCompact ? "p-2.5" : "p-3", className)}>
      <div className="flex flex-1 flex-col">
        <Link href={botHref} className="flex flex-col outline-none">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="min-w-0 flex-1 truncate text-sm font-semibold leading-tight">
              {bot.name}
            </h3>
            <BotStatusBadges
              createdAt={bot.createdAt}
              updatedAt={bot.updatedAt}
              isFeatured={bot.isFeatured}
            />
          </div>

          <BotCoverImage
            name={bot.name}
            imageUrl={bot.imageUrl}
            aspectClass={isCompact ? "aspect-square max-h-24" : "aspect-[3/4]"}
            className="mb-2.5"
          />

          {!isCompact && (
            <p className="mb-2.5 line-clamp-2 text-sm text-muted-foreground">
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
              preferHandle
              className="text-muted-foreground"
            />
          </p>
        )}

        <Link href={botHref} className="outline-none">
          <div className={cn("flex flex-wrap items-center gap-1.5", isCompact ? "mb-2" : "mb-2.5")}>
            {bot.visibility && (
              <Badge variant="outline" className="text-[10px] capitalize">
                {bot.visibility}
              </Badge>
            )}
            {visibleTags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-violet-600/10 text-[10px] capitalize text-violet-200"
              >
                {tag}
              </Badge>
            ))}
            {tagOverflow > 0 && (
              <Badge variant="outline" className="text-[10px] text-muted-foreground">
                +{tagOverflow}
              </Badge>
            )}
          </div>
        </Link>

        <BotMetaLine
          updatedAt={bot.updatedAt}
          commentCount={comments}
          className="mb-2.5"
        />
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-2.5">
        <div className="flex items-center gap-1.5">
          <BotLikeButton
            botId={bot.id}
            initialLiked={bot.likedByMe ?? false}
            initialCount={likes}
            isLoggedIn={isLoggedIn}
            size="xs"
          />
          <StatPill icon={MessageSquare} value={chats} className="px-2 py-0.5" />
        </div>
        {showChatButton && (
          <Button size="sm" variant="outline" className="h-7 gap-1 px-2.5 text-xs" asChild>
            <Link href={botHref}>
              Chat
              <ArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        )}
      </div>
    </GlowCard>
  );
}
