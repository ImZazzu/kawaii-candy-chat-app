import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { listMyCharacters } from "@kawaii/core/characters/service";
import { attachLikedByMeToCharacters } from "@kawaii/core/characters/likes/enrich";
import { getCreatorStats } from "@kawaii/core/creator/analytics";
import { CharacterList } from "@/components/characters/character-list";
import { CreatorStatsPanel } from "@/components/creator/creator-stats-panel";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { DISCOVER_CREATE } from "@kawaii/core/navigation/paths";

export default async function MyCharactersPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const [characters, creatorStats] = await Promise.all([
    attachLikedByMeToCharacters(await listMyCharacters(session.user.id), session.user.id),
    getCreatorStats(session.user.id),
  ]);

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          title="My Characters"
          description="Manage the characters you've created."
          actions={
            <Button asChild>
              <Link href={DISCOVER_CREATE}>Create Character</Link>
            </Button>
          }
        />
        <CreatorStatsPanel
          tipsReceivedCredits={creatorStats.tipsReceivedCredits}
          tipCount={creatorStats.tipCount}
          totalChats={creatorStats.totalChats}
          characters={creatorStats.characters}
        />
        <CharacterList
          characters={characters}
          isLoggedIn
          emptyMessage="You haven't created any characters yet."
        />
      </div>
    </main>
  );
}
