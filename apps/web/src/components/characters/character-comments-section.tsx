"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { CharacterAvatar } from "@/components/shared/character-avatar";
import { UserProfileLink } from "@/components/shared/user-profile-link";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { toast, toastApiError } from "@/lib/toast";

export interface CharacterCommentItem {
  id: string;
  content: string;
  createdAt: string | Date;
  user: { id: string; name: string | null; handle?: string | null };
}

interface CharacterCommentsSectionProps {
  characterId: string;
  isLoggedIn: boolean;
  initialComments: CharacterCommentItem[];
  initialCount: number;
}

function formatRelativeTime(date: Date) {
  const now = Date.now();
  const diff = now - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export function CharacterCommentsSection({
  characterId,
  isLoggedIn,
  initialComments,
  initialCount,
}: CharacterCommentsSectionProps) {
  const [comments, setComments] = useState(initialComments);
  const [count, setCount] = useState(initialCount);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/characters/${characterId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        toastApiError(new Error(data.error || "Failed to post comment"));
        return;
      }

      const comment = await res.json();
      setComments((prev) => [
        {
          ...comment,
          createdAt: comment.createdAt,
        },
        ...prev,
      ]);
      setCount((c) => c + 1);
      setContent("");
      toast.success("Comment posted");
    } catch (err) {
      toastApiError(err, "Failed to post comment");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="max-w-2xl">
      <h2 className="mb-4 text-xl font-semibold">
        Comments {count > 0 && <span className="text-muted-foreground">({count})</span>}
      </h2>

      <GlowCard className="p-5 sm:p-6">
        {isLoggedIn ? (
          <form onSubmit={handleSubmit} className="mb-6 space-y-3">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your thoughts about this character..."
              maxLength={500}
              rows={3}
            />
            <Button type="submit" size="sm" disabled={loading || !content.trim()}>
              {loading ? "Posting..." : "Post comment"}
            </Button>
          </form>
        ) : (
          <div className="mb-6 rounded-lg border border-dashed border-border/60 p-4 text-center text-sm text-muted-foreground">
            <MessageSquare className="mx-auto mb-2 h-5 w-5" />
            <Link href="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>{" "}
            to leave a comment.
          </div>
        )}

        {comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet. Be the first to share your thoughts.</p>
        ) : (
          <div className="space-y-4">
            {comments.map((comment, index) => (
              <div key={comment.id}>
                {index > 0 && <Separator className="mb-4" />}
                <div className="flex gap-3">
                  <CharacterAvatar name={comment.user.name || "User"} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <UserProfileLink
                        handle={comment.user.handle}
                        name={comment.user.name}
                        className="text-sm font-medium"
                      />
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(new Date(comment.createdAt))}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{comment.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlowCard>
    </section>
  );
}
