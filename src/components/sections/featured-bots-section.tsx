import Link from "next/link";
import { auth } from "@/lib/auth";
import { listFeaturedPublicBots } from "@/lib/bot/service";
import { attachLikedByMeToBots } from "@/lib/bot/likes/enrich";
import { BotCard } from "@/components/bots/bot-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { DISCOVER_CREATE, DISCOVER_HOME } from "@/lib/discover/paths";

export async function FeaturedBotsSection() {
  const session = await auth();
  let bots: Awaited<ReturnType<typeof listFeaturedPublicBots>> = [];
  try {
    bots = await attachLikedByMeToBots(
      await listFeaturedPublicBots(6),
      session?.user?.id
    );
  } catch {
    // Database unavailable — show empty state instead of crashing the homepage.
  }

  return (
    <section aria-labelledby="featured-heading" className="relative bg-muted/20 px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 id="featured-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Popular Characters
          </h2>
          <p className="mt-4 text-muted-foreground">
            Trending bots created by the community. Start a conversation in one click.
          </p>
        </div>

        {bots.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No public characters yet"
            description="Be the first to create a character and share it with the community."
            actionLabel="Create a Bot"
            actionHref={DISCOVER_CREATE}
          />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {bots.map((bot) => (
                <BotCard key={bot.id} bot={bot} isLoggedIn={Boolean(session?.user?.id)} />
              ))}
            </div>
            <div className="mt-10 text-center">
              <Button variant="outline" size="lg" asChild>
                <Link href={DISCOVER_HOME}>Browse all characters</Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
