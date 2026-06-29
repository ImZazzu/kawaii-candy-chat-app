import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ComparePage } from "@kawaii/core/marketing/compare";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CompareRelatedProps {
  pages: ComparePage[];
}

export function CompareRelated({ pages }: CompareRelatedProps) {
  if (!pages.length) return null;

  return (
    <section aria-labelledby="related-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <h2 id="related-heading" className="mb-8 text-2xl font-bold tracking-tight sm:text-3xl">
          Related comparisons
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {pages.map((relatedPage) => (
            <GlowCard key={relatedPage.slug} className="card-hover">
              <Link href={`/compare/${relatedPage.slug}`} className="block p-6">
                <Badge variant="secondary" className="mb-3 text-xs">
                  {relatedPage.category}
                </Badge>
                <h3 className="font-semibold">vs {relatedPage.competitorName}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {relatedPage.hubVerdict}
                </p>
                <Button variant="ghost" size="sm" className="mt-4 h-8 px-0 text-violet-400 hover:text-violet-300">
                  Read comparison
                  <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
                </Button>
              </Link>
            </GlowCard>
          ))}
        </div>
      </div>
    </section>
  );
}
