"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquare, Trash2 } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { CharacterAvatar } from "@/components/shared/character-avatar";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export interface ChatSummary {
  id: string;
  character: { id: string; name: string };
  messages: { content: string; role: string }[];
  updatedAt: Date;
}

function formatRelativeTime(date: Date) {
  const now = Date.now();
  const diff = now - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

export function ChatSummaryCard({ chat }: { chat: ChatSummary }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastMessage = chat.messages[0];
  const preview = lastMessage
    ? `${lastMessage.role === "user" ? "You" : chat.character.name}: ${lastMessage.content}`
    : "No messages yet";

  async function handleDelete() {
    setDeleting(true);
    setError(null);

    try {
      const res = await fetch(`/api/chats/${chat.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Failed to delete chat");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete chat");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <GlowCard className="relative flex h-full flex-col justify-between p-4 transition-base hover:-translate-y-0.5">
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-10 size-8 text-muted-foreground hover:text-destructive"
              aria-label={`Delete chat with ${chat.character.name}`}
              disabled={deleting}
              onClick={(e) => e.stopPropagation()}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          }
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this chat?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes your conversation with {chat.character.name}. You can always start
              a new chat with them later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                void handleDelete();
              }}
            >
              {deleting ? "Deleting..." : "Delete chat"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Link href={`/chat/${chat.id}`} className="block min-w-0 flex-1 outline-none">
        <div className="flex items-start gap-3 pr-8">
          <CharacterAvatar name={chat.character.name} size="sm" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold">{chat.character.name}</h3>
            <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{preview}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <MessageSquare className="h-3.5 w-3.5 shrink-0" />
          <span>{formatRelativeTime(chat.updatedAt)}</span>
        </div>
      </Link>

      {error ? <p className="mt-2 text-xs text-red-400">{error}</p> : null}
    </GlowCard>
  );
}
