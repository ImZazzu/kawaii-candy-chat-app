import { BotOff } from "lucide-react";
import { BotCard, BotCardData } from "@/components/bots/bot-card";
import { EmptyState } from "@/components/shared/empty-state";

interface BotListProps {
  bots: BotCardData[];
  emptyMessage?: string;
  variant?: "default" | "compact";
}

export function BotList({ bots, emptyMessage, variant = "default" }: BotListProps) {
  if (bots.length === 0) {
    return (
      <EmptyState
        icon={BotOff}
        title="No bots found"
        description={emptyMessage ?? "No bots match your search."}
        actionLabel="Create a bot"
        actionHref="/bots/create"
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {bots.map((bot) => (
        <BotCard key={bot.id} bot={bot} variant={variant} />
      ))}
    </div>
  );
}

export type { BotCardData as BotListItem };
