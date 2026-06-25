import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getUser } from "@/lib/user/service";
import { getCreatorStats } from "@/lib/creator/analytics";
import { getBillingOverview } from "@/lib/billing/service";
import { CreatorStatsPanel } from "@/components/dashboard/creator-stats-panel";
import { PaymentFailedBanner } from "@/components/billing/payment-failed-banner";
import { listRecentMyBots } from "@/lib/bot/service";
import { getRecentConversationsByUser } from "@/lib/chat/repository";
import { StatsCard } from "@/components/dashboard/stats-card";
import { BotSummaryCard } from "@/components/dashboard/bot-summary-card";
import { ChatSummaryCard } from "@/components/dashboard/chat-summary-card";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/gradient-text";
import { Bot, MessageSquare } from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const [user, bots, chats, creatorStats, billingOverview] = await Promise.all([
    getUser(session.user.id),
    listRecentMyBots(session.user.id, 4),
    getRecentConversationsByUser(session.user.id, 4),
    getCreatorStats(session.user.id),
    getBillingOverview(session.user.id),
  ]);

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          title={
            <>
              Welcome back, <GradientText as="span">{user.name || "Creator"}</GradientText>
            </>
          }
          description="Here is everything happening with your characters."
          actions={
            <Button variant="outline" size="sm" asChild>
              <Link href="/settings/profile">Account settings</Link>
            </Button>
          }
        />

        {billingOverview.showPaymentFailedBanner && (
          <div className="mb-8">
            <PaymentFailedBanner />
          </div>
        )}

        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard label="Bots Created" value={user._count.bots} />
          <StatsCard label="Chats" value={user._count.conversations} />
          <StatsCard label="Credits" value={user.credits} subtext="Tip creators or upgrade later" />
          <StatsCard
            label="Plan"
            value={user.subscriptionTier}
            subtext="Compare plans"
            href="/upgrade"
          />
        </div>

        <CreatorStatsPanel
          tipsReceivedCredits={creatorStats.tipsReceivedCredits}
          tipCount={creatorStats.tipCount}
          totalChats={creatorStats.totalChats}
          bots={creatorStats.bots}
        />

        <section className="mb-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Your Bots</h2>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/bots/mine">View All</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/bots/create">Create Bot</Link>
              </Button>
            </div>
          </div>
          {bots.length === 0 ? (
            <EmptyState
              icon={Bot}
              title="No bots yet"
              description="Create your first AI character and start chatting."
              actionLabel="Create Bot"
              actionHref="/bots/create"
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {bots.map((bot) => (
                <BotSummaryCard key={bot.id} bot={bot} />
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Chats</h2>
            <Button variant="outline" size="sm" asChild>
              <Link href="/chats">View All</Link>
            </Button>
          </div>
          {chats.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No conversations yet"
              description="Discover characters and start your first chat."
              actionLabel="Discover Bots"
              actionHref="/bots"
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {chats.map((chat) => (
                <ChatSummaryCard key={chat.id} chat={chat} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
