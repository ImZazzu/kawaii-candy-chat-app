import { BotOff } from "lucide-react";
import { BotCard, BotCardData } from "@/components/bots/bot-card";
import { EmptyState } from "@/components/shared/empty-state";
import { DISCOVER_CREATE } from "@/lib/discover/paths";

interface BotListProps {
  bots: BotCardData[];
  emptyMessage?: string;
  variant?: "default" | "compact";
  showCreator?: boolean;
  isLoggedIn?: boolean;
}

export function BotList({
  bots,
  emptyMessage,
  variant = "default",
  showCreator = true,
  isLoggedIn = false,
}: BotListProps) {
  if (bots.length === 0) {
    return (
      <EmptyState
        icon={BotOff}
        title="No bots found"
        description={emptyMessage ?? "No bots match your search."}
        actionLabel="Create a bot"
        actionHref={DISCOVER_CREATE}
      />
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {bots.map((bot) => (
        <BotCard
          key={bot.id}
          bot={bot}
          variant={variant}
          showCreator={showCreator}
          isLoggedIn={isLoggedIn}
        />
      ))}
    </div>
  );
}

export type { BotCardData as BotListItem };
