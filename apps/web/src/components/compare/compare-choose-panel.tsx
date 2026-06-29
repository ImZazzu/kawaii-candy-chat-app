"use client";

import { ChevronDown } from "lucide-react";
import type { ComparePage } from "@kawaii/core/marketing/compare";
import { Card } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface CompareChoosePanelProps {
  page: ComparePage;
}

function ChooseList({ bullets }: { bullets: string[] }) {
  return (
    <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
      {bullets.map((bullet) => (
        <li key={bullet} className="flex gap-2">
          <span className="text-violet-400" aria-hidden>
            ·
          </span>
          {bullet}
        </li>
      ))}
    </ul>
  );
}

export function CompareChoosePanel({ page }: CompareChoosePanelProps) {
  const [competitorOpen, setCompetitorOpen] = useState(false);
  const [kawaiiOpen, setKawaiiOpen] = useState(true);

  return (
    <section aria-labelledby="choose-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-10 text-center">
          <h2 id="choose-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Who should choose which?
          </h2>
          <p className="mt-4 text-muted-foreground">Honest picks. We want you on the right platform.</p>
        </div>

        <div className="space-y-4">
          <Card className="overflow-hidden border-border/50 bg-card/30">
            <Collapsible open={kawaiiOpen} onOpenChange={setKawaiiOpen}>
              <CollapsibleTrigger className="flex w-full items-center justify-between px-5 py-4 text-left font-medium hover:bg-muted/30">
                {page.choosePanel.kawaiiTitle}
                <ChevronDown
                  className={cn("h-4 w-4 shrink-0 transition-transform", kawaiiOpen && "rotate-180")}
                  aria-hidden
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="border-t border-border/50 px-5 pb-5">
                <ChooseList bullets={page.choosePanel.kawaiiBullets} />
              </CollapsibleContent>
            </Collapsible>
          </Card>

          <Card className="overflow-hidden border-border/50 bg-card/30">
            <Collapsible open={competitorOpen} onOpenChange={setCompetitorOpen}>
              <CollapsibleTrigger className="flex w-full items-center justify-between px-5 py-4 text-left font-medium hover:bg-muted/30">
                {page.choosePanel.competitorTitle}
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform",
                    competitorOpen && "rotate-180"
                  )}
                  aria-hidden
                />
              </CollapsibleTrigger>
              <CollapsibleContent className="border-t border-border/50 px-5 pb-5">
                <ChooseList bullets={page.choosePanel.competitorBullets} />
              </CollapsibleContent>
            </Collapsible>
          </Card>
        </div>
      </div>
    </section>
  );
}
