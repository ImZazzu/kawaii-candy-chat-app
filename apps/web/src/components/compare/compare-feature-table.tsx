"use client";

import { BRAND_NAME } from "@kawaii/core/config/brand";
import type { ComparePage } from "@kawaii/core/marketing/compare";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Info } from "lucide-react";

interface CompareFeatureTableProps {
  page: ComparePage;
}

function WinnerBadge({ winner }: { winner?: "kawaii" | "competitor" | "tie" }) {
  if (!winner || winner === "tie") return null;
  if (winner === "kawaii") {
    return (
      <Badge variant="secondary" className="ml-2 border-violet-500/30 bg-violet-500/10 text-violet-300">
        Winner
      </Badge>
    );
  }
  return null;
}

export function CompareFeatureTable({ page }: CompareFeatureTableProps) {
  return (
    <section aria-labelledby="compare-table-heading" className="px-4 py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <h2 id="compare-table-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            Side-by-side comparison
          </h2>
          <p className="mt-4 text-muted-foreground">
            How {BRAND_NAME} stacks up against {page.competitorName} for AI roleplay, pricing, and creators.
          </p>
        </div>

        <Card className="overflow-hidden border-border/50 bg-card/50">
          <ScrollArea className="w-full">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="min-w-[140px]">Feature</TableHead>
                  <TableHead className="min-w-[160px] bg-violet-500/5 text-violet-300 ring-1 ring-inset ring-violet-500/20">
                    {BRAND_NAME}
                  </TableHead>
                  <TableHead className="min-w-[160px]">{page.competitorName}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {page.comparisonRows.map((row) => (
                  <TableRow key={row.feature}>
                    <TableCell className="font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        {row.feature}
                        {row.feature === "Chat memory" || row.tooltip ? (
                          <Tooltip>
                            <TooltipTrigger
                              className="inline-flex text-muted-foreground hover:text-foreground"
                              aria-label={`About ${row.feature}`}
                            >
                              <Info className="h-3.5 w-3.5" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                              {row.tooltip}
                            </TooltipContent>
                          </Tooltip>
                        ) : null}
                      </span>
                    </TableCell>
                    <TableCell
                      className={cn(
                        "bg-violet-500/5 font-medium text-foreground",
                        row.winner === "kawaii" && "text-violet-200"
                      )}
                    >
                      {row.kawaii}
                      <WinnerBadge winner={row.winner} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">{row.competitor}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </Card>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Competitor pricing and features change. Verify on their site.
        </p>
      </div>
    </section>
  );
}
