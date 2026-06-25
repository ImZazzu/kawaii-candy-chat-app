import Link from "next/link";
import { Suspense } from "react";
import { listPublicBots, listPublicBotTags } from "@/lib/bot/service";
import { BotList } from "@/components/bots/bot-list";
import { DiscoverToolbar } from "@/components/bots/discover-toolbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

interface PublicBotsPageProps {
  searchParams: Promise<{ q?: string; tag?: string; sort?: string }>;
}

export default async function PublicBotsPage({ searchParams }: PublicBotsPageProps) {
  const params = await searchParams;
  const search = params.q?.trim();
  const tag = params.tag?.trim();
  const sort =
    params.sort === "popular"
      ? "popular"
      : params.sort === "trending"
        ? "trending"
        : "newest";

  const [bots, tags] = await Promise.all([
    listPublicBots({ search, tag, sort }),
    listPublicBotTags(),
  ]);

  return (
    <main className="min-h-screen bg-app-subtle">
      <div className="container mx-auto px-4 py-8">
        <PageHeader
          title="Discover Characters"
          description="Browse community-created AI personalities. Search by name, filter by tag, or sort by popularity."
          actions={
            <>
              <Button variant="outline" asChild>
                <Link href="/bots/mine">My Bots</Link>
              </Button>
              <Button asChild>
                <Link href="/bots/create">Create Bot</Link>
              </Button>
            </>
          }
        />

        <Suspense fallback={null}>
          <DiscoverToolbar
            tags={tags}
            initialSearch={search ?? ""}
            initialTag={tag ?? ""}
            initialSort={sort}
          />
        </Suspense>

        <BotList
          bots={bots}
          emptyMessage={
            search || tag
              ? "No bots match your filters. Try different search terms or tags."
              : "No public bots yet. Be the first to create one!"
          }
        />
      </div>
    </main>
  );
}
