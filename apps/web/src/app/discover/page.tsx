import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { listPublicCharacters, listPublicCharacterTags } from "@kawaii/core/characters/service";
import { attachLikedByMeToCharacters } from "@kawaii/core/characters/likes/enrich";
import { getRecentConversationsByUser } from "@kawaii/core/chat/repository";
import { CharacterList } from "@/components/characters/character-list";
import { DiscoverToolbar } from "@/components/characters/discover-toolbar";
import { ChatSummaryCard } from "@/components/creator/chat-summary-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { DISCOVER_CREATE, DISCOVER_MINE } from "@kawaii/core/navigation/paths";

interface DiscoverPageProps {
  searchParams: Promise<{ q?: string; tag?: string; sort?: string }>;
}

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const params = await searchParams;
  const search = params.q?.trim();
  const tag = params.tag?.trim();
  const sort =
    params.sort === "popular"
      ? "popular"
      : params.sort === "trending"
        ? "trending"
        : "newest";

  const session = await auth();

  const [characters, tags, recentChats] = await Promise.all([
    listPublicCharacters({ search, tag, sort }),
    listPublicCharacterTags(),
    session?.user?.id
      ? getRecentConversationsByUser(session.user.id, 3)
      : Promise.resolve([]),
  ]);

  const charactersWithLikes = await attachLikedByMeToCharacters(characters, session?.user?.id);

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          title="Discover Characters"
          description="Browse community-created AI personalities. Search by name, filter by tag, or sort by popularity."
          actions={
            <>
              <Button variant="outline" asChild>
                <Link href={DISCOVER_MINE}>My Characters</Link>
              </Button>
              <Button asChild>
                <Link href={DISCOVER_CREATE}>Create Character</Link>
              </Button>
            </>
          }
        />

        {recentChats.length > 0 && (
          <section className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Continue chatting</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/chats">View all</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recentChats.map((chat) => (
                <ChatSummaryCard key={chat.id} chat={chat} />
              ))}
            </div>
          </section>
        )}

        <Suspense fallback={null}>
          <DiscoverToolbar
            tags={tags}
            initialSearch={search ?? ""}
            initialTag={tag ?? ""}
            initialSort={sort}
          />
        </Suspense>

        <CharacterList
          characters={charactersWithLikes}
          isLoggedIn={Boolean(session?.user?.id)}
          emptyMessage={
            search || tag
              ? "No characters match your filters. Try different search terms or tags."
              : "No public characters yet. Be the first to create one!"
          }
        />
      </div>
    </main>
  );
}
