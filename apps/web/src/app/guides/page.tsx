import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { GUIDE_COLLECTIONS } from "@kawaii/core/marketing/guides";
import { GUIDES_HOME } from "@kawaii/core/navigation/paths";
import { GradientText } from "@/components/gradient-text";
import { GlowCard } from "@/components/glow-card";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

export const metadata = buildPageMetadata({
  title: "Guides",
  description:
    "Documentation for creating AI characters, using template variables, and publishing on Kawaii Candy.",
  path: GUIDES_HOME,
});

export default function GuidesHubPage() {
  return (
    <div className="min-h-screen bg-background">
      <section className="border-b border-border/50 bg-muted/20 px-4 py-12">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            <GradientText as="span">Guides</GradientText>
          </h1>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Learn how to build characters, use template variables, and get the most from Kawaii Candy.
          </p>
        </div>
      </section>

      <main className="container mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-4 sm:grid-cols-2">
          {GUIDE_COLLECTIONS.map((collection) => (
            <Link key={collection.id} href={collection.basePath}>
              <GlowCard className="h-full p-6 transition-base hover:border-violet-500/30">
                <h2 className="text-lg font-semibold text-foreground">{collection.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{collection.description}</p>
                <p className="mt-4 text-xs text-muted-foreground">
                  {collection.pages.length} articles · Updated {collection.lastUpdated}
                </p>
              </GlowCard>
            </Link>
          ))}
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
