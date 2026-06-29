import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ComparePage } from "@kawaii/core/marketing/compare";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface CompareHubGridProps {
  pages: ComparePage[];
}

export function CompareHubGrid({ pages }: CompareHubGridProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {pages.map((page) => (
        <GlowCard key={page.slug} className="card-hover h-full">
          <Link href={`/compare/${page.slug}`} className="flex h-full flex-col p-6">
            <Badge variant="secondary" className="mb-3 w-fit text-xs">
              {page.category}
            </Badge>
            <h2 className="text-lg font-bold">vs {page.competitorName}</h2>
            <p className="mt-2 flex-1 text-sm text-muted-foreground">{page.hubVerdict}</p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-4 h-8 w-fit px-0 text-violet-400 hover:text-violet-300"
            >
              View comparison
              <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
            </Button>
          </Link>
        </GlowCard>
      ))}
    </div>
  );
}
