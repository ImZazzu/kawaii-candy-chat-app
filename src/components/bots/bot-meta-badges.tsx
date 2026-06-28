import { MessageCircle, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatRelativeUpdatedAt, isNewBot } from "@/lib/bot/card-meta";
import { cn } from "@/lib/utils";

interface BotStatusBadgesProps {
  createdAt?: string | Date;
  isFeatured?: boolean;
  className?: string;
}

export function BotStatusBadges({ createdAt, isFeatured, className }: BotStatusBadgesProps) {
  const showNewBadge = createdAt ? isNewBot(createdAt) : false;
  const showFeaturedBadge = Boolean(isFeatured);

  if (!showNewBadge && !showFeaturedBadge) {
    return null;
  }

  return (
    <div className={cn("flex shrink-0 items-center gap-1", className)}>
      {showNewBadge && (
        <Badge className="h-5 bg-emerald-600/90 px-1.5 text-[10px] text-white hover:bg-emerald-600/90">
          New
        </Badge>
      )}
      {showFeaturedBadge && (
        <Badge
          variant="outline"
          className="h-5 gap-0.5 border-amber-500/40 bg-amber-500/10 px-1.5 text-[10px] text-amber-200"
        >
          <Sparkles className="h-2.5 w-2.5" />
          Featured
        </Badge>
      )}
    </div>
  );
}

interface BotMetaLineProps {
  updatedAt?: string | Date;
  commentCount?: number;
  className?: string;
}

export function BotMetaLine({ updatedAt, commentCount = 0, className }: BotMetaLineProps) {
  const updatedLabel = updatedAt ? formatRelativeUpdatedAt(updatedAt) : null;

  if (!updatedLabel && commentCount <= 0) {
    return null;
  }

  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground",
        className
      )}
    >
      {updatedLabel && <span>{updatedLabel}</span>}
      {updatedLabel && commentCount > 0 && <span aria-hidden>·</span>}
      {commentCount > 0 && (
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="h-3 w-3" />
          {commentCount} {commentCount === 1 ? "comment" : "comments"}
        </span>
      )}
    </p>
  );
}
