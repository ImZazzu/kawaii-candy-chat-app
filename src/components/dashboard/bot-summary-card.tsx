import { BotCard, BotCardData } from "@/components/bots/bot-card";

export type BotSummary = BotCardData;

export function BotSummaryCard({ bot }: { bot: BotCardData }) {
  return <BotCard bot={bot} variant="compact" showChatButton={false} />;
}
