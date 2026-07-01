"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CharacterLikeButtonProps {
  characterId: string;
  initialLiked: boolean;
  initialCount: number;
  isLoggedIn: boolean;
  size?: "xs" | "sm";
  showLabel?: boolean;
  className?: string;
}

export function CharacterLikeButton({
  characterId,
  initialLiked,
  initialCount,
  isLoggedIn,
  size = "xs",
  showLabel = false,
  className,
}: CharacterLikeButtonProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  async function toggleLike(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!isLoggedIn || loading) return;

    setLoading(true);
    const res = await fetch(`/api/characters/${characterId}/likes`, { method: "POST" });
    setLoading(false);
    if (!res.ok) return;

    const data = await res.json();
    setLiked(data.likedByMe);
    setLikeCount(data.count);
    router.refresh();
  }

  const icon = loading ? (
    <Loader2 className="h-3.5 w-3.5 animate-spin" />
  ) : (
    <Heart className={cn("h-3.5 w-3.5", liked && "fill-current")} />
  );

  if (size === "xs") {
    if (!isLoggedIn) {
      return (
        <Link
          href="/login"
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:border-rose-500/40 hover:text-foreground",
            className
          )}
        >
          {icon}
          <span className="font-medium text-foreground">{likeCount}</span>
        </Link>
      );
    }

    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={toggleLike}
        disabled={loading}
        aria-pressed={liked}
        aria-label={liked ? "Unlike" : "Like"}
        className={cn(
          "h-auto gap-1 rounded-full px-2 py-0.5 text-xs",
          liked
            ? "border-rose-500/50 bg-rose-600/20 text-rose-200 hover:bg-rose-600/30"
            : "border-border/60 bg-muted/40 text-muted-foreground hover:border-rose-500/40 hover:text-foreground",
          className
        )}
      >
        {icon}
        <span className={cn("font-medium", liked ? "text-rose-100" : "text-foreground")}>
          {likeCount}
        </span>
      </Button>
    );
  }

  if (!isLoggedIn) {
    return (
      <Button variant="outline" size="sm" asChild className={className}>
        <Link href="/login">
          <Heart className="h-4 w-4" />
          Like ({likeCount})
        </Link>
      </Button>
    );
  }

  return (
    <Button
      variant={liked ? "default" : "outline"}
      size="sm"
      onClick={toggleLike}
      disabled={loading}
      className={cn(liked && "bg-rose-600 hover:bg-rose-500", className)}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {showLabel ? `${liked ? "Liked" : "Like"} (${likeCount})` : likeCount}
    </Button>
  );
}
