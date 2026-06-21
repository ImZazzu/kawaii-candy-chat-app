import Link from "next/link";
import { GlowCard } from "@/components/glow-card";
import { BotAvatar } from "@/components/shared/bot-avatar";
import { MessageSquare } from "lucide-react";

export interface ChatSummary {
  id: string;
  bot: { id: string; name: string };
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
  const lastMessage = chat.messages[0];
  const preview = lastMessage
    ? `${lastMessage.role === "user" ? "You" : chat.bot.name}: ${lastMessage.content}`
    : "No messages yet";

  return (
    <Link href={`/chat/${chat.id}`} className="block outline-none">
      <GlowCard className="flex h-full flex-col justify-between p-4 transition-base hover:-translate-y-0.5">
        <div className="flex items-start gap-3">
          <BotAvatar name={chat.bot.name} size="sm" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold">{chat.bot.name}</h3>
            <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{preview}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <MessageSquare className="h-3.5 w-3.5 shrink-0" />
          <span>{formatRelativeTime(chat.updatedAt)}</span>
        </div>
      </GlowCard>
    </Link>
  );
}
