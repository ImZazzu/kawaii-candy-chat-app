import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { listMyBots } from "@/lib/bot/service";
import { attachLikedByMeToBots } from "@/lib/bot/likes/enrich";
import { getCreatorStats } from "@/lib/creator/analytics";
import { BotList } from "@/components/bots/bot-list";
import { CreatorStatsPanel } from "@/components/dashboard/creator-stats-panel";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { DISCOVER_CREATE } from "@/lib/discover/paths";

export default async function MyBotsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const [bots, creatorStats] = await Promise.all([
    attachLikedByMeToBots(await listMyBots(session.user.id), session.user.id),
    getCreatorStats(session.user.id),
  ]);

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          title="My Bots"
          description="Manage the characters you've created."
          actions={
            <Button asChild>
              <Link href={DISCOVER_CREATE}>Create Bot</Link>
            </Button>
          }
        />
        <CreatorStatsPanel
          tipsReceivedCredits={creatorStats.tipsReceivedCredits}
          tipCount={creatorStats.tipCount}
          totalChats={creatorStats.totalChats}
          bots={creatorStats.bots}
        />
        <BotList
          bots={bots}
          isLoggedIn
          emptyMessage="You haven't created any bots yet."
        />
      </div>
    </main>
  );
}
