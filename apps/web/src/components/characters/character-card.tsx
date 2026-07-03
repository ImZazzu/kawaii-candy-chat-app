import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { UserProfileLink } from "@/components/shared/user-profile-link";
import { CharacterCoverImage } from "@/components/characters/character-cover-image";
import { CharacterLikeButton } from "@/components/characters/character-like-button";
import { CharacterMetaLine, CharacterStatusBadges } from "@/components/characters/character-meta-badges";
import { StatPill } from "@/components/shared/stat-pill";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getVisibleTagCount, splitTagsForDisplay } from "@kawaii/core/characters/card-meta";
import { getTagsForDisplay } from "@kawaii/core/characters/nsfw";
import { substituteCharacterDisplayText } from "@kawaii/core/characters/display-text";
import { discoverCharacterPath } from "@kawaii/core/navigation/paths";
import { cn } from "@/lib/utils";

export interface CharacterCardData {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  visibility?: string;
  isNsfw?: boolean;
  tags?: string[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
  isFeatured?: boolean;
  likedByMe?: boolean;
  creator?: { id: string; name: string | null; handle?: string | null } | null;
  _count?: { likes: number; conversations: number; comments?: number };
}

interface CharacterCardProps {
  character: CharacterCardData;
  variant?: "default" | "compact";
  showChatButton?: boolean;
  showCreator?: boolean;
  isLoggedIn?: boolean;
  className?: string;
}

export function CharacterCard({
  character,
  variant = "default",
  showChatButton = true,
  showCreator = true,
  isLoggedIn = false,
  className,
}: CharacterCardProps) {
  const isCompact = variant === "compact";
  const likes = character._count?.likes ?? 0;
  const chats = character._count?.conversations ?? 0;
  const comments = character._count?.comments ?? 0;
  const tags = character.tags ?? [];
  const characterHref = discoverCharacterPath(character.id);
  const maxVisibleTags = getVisibleTagCount(isCompact);
  const displayTags = getTagsForDisplay(tags, character.isNsfw ?? false);
  const { visible: visibleTags, overflow: tagOverflow } = splitTagsForDisplay(
    displayTags,
    maxVisibleTags
  );
  const displayDescription = substituteCharacterDisplayText(character.description, {
    name: character.name,
    description: character.description,
    systemPrompt: "",
    rules: "",
  });

  return (
    <GlowCard
      className={cn("group h-full", isCompact ? "p-2.5" : "p-3", className)}
      innerClassName="flex h-full min-h-0 flex-col"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <Link href={characterHref} className="flex flex-col outline-none">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3
              className={cn(
                "min-w-0 flex-1 truncate font-semibold leading-tight",
                isCompact ? "text-sm" : "text-base"
              )}
            >
              {character.name}
            </h3>
            <CharacterStatusBadges
              createdAt={character.createdAt}
              updatedAt={character.updatedAt}
              isFeatured={character.isFeatured}
            />
          </div>

          <CharacterCoverImage
            name={character.name}
            imageUrl={character.imageUrl}
            aspectClass={isCompact ? "aspect-square max-h-24" : "aspect-[3/4]"}
            className="mb-2.5"
          />

          {!isCompact && (
            <p className="mb-2.5 line-clamp-2 text-sm text-muted-foreground">
              {displayDescription || "No description provided."}
            </p>
          )}
        </Link>

        {showCreator && character.creator && (
          <p className="mb-2 truncate text-xs text-muted-foreground">
            by{" "}
            <UserProfileLink
              handle={character.creator.handle}
              name={character.creator.name}
              preferHandle
              className="text-muted-foreground"
            />
          </p>
        )}

        <Link href={characterHref} className="outline-none">
          <div className={cn("flex flex-wrap items-center gap-1.5", isCompact ? "mb-2" : "mb-2.5")}>
            {character.visibility && (
              <Badge variant="outline" className="text-[10px] capitalize">
                {character.visibility}
              </Badge>
            )}
            {character.isNsfw ? (
              <Badge className="border-red-500/40 bg-red-500/15 text-[10px] text-red-300">NSFW</Badge>
            ) : null}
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

        <CharacterMetaLine
          updatedAt={character.updatedAt}
          commentCount={comments}
          className="mb-2.5"
        />
      </div>

      <div className="mt-auto flex shrink-0 items-center justify-between border-t border-border/50 pt-2.5">
        <div className="flex items-center gap-1.5">
          <CharacterLikeButton
            characterId={character.id}
            initialLiked={character.likedByMe ?? false}
            initialCount={likes}
            isLoggedIn={isLoggedIn}
            size="xs"
          />
          <StatPill icon={MessageSquare} value={chats} className="px-2 py-0.5" />
        </div>
        {showChatButton && (
          <Button size="sm" variant="outline" className="h-7 gap-1 px-2.5 text-xs" asChild>
            <Link href={characterHref}>
              Chat
              <ArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        )}
      </div>
    </GlowCard>
  );
}
