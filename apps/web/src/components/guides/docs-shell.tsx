"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Menu } from "lucide-react";
import type { GuideCollection, GuidePage } from "@kawaii/core/marketing/guides";
import { getCharacterCreationPagePath } from "@kawaii/core/marketing/guides";
import { GUIDES_HOME } from "@kawaii/core/navigation/paths";
import { GuideNav } from "@/components/guides/guide-nav";
import { GuideSectionBlock } from "@/components/guides/guide-section-block";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface DocsShellProps {
  collection: GuideCollection;
  page: GuidePage;
  prev: GuidePage | null;
  next: GuidePage | null;
  children?: React.ReactNode;
}

export function DocsShell({ collection, page, prev, next, children }: DocsShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <section className="border-b border-border/50 bg-muted/20 px-4 py-10">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Link href={GUIDES_HOME} className="hover:text-foreground">
              Guides
            </Link>
            <span>/</span>
            <Link href={collection.basePath} className="hover:text-foreground">
              {collection.title}
            </Link>
            {page.slug ? (
              <>
                <span>/</span>
                <span className="text-foreground">{page.title}</span>
              </>
            ) : null}
          </div>
          <Badge
            variant="secondary"
            className="mb-4 mt-4 border-violet-500/30 bg-violet-500/10 text-violet-300"
          >
            Documentation
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{page.title}</h1>
          <p className="mt-3 max-w-3xl text-muted-foreground">{page.description}</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Last updated: <span className="text-foreground">{collection.lastUpdated}</span>
          </p>
        </div>
      </section>

      <div className="container mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 lg:hidden">
          <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogTrigger
              render={
                <Button variant="outline" size="sm" className="gap-2">
                  <Menu className="h-4 w-4" />
                  Guide menu
                </Button>
              }
            />
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle>{collection.title}</DialogTitle>
              </DialogHeader>
              <GuideNav collection={collection} onNavigate={() => setMobileOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <GuideNav collection={collection} />
            </div>
          </aside>

          <main className="min-w-0">
            {children ?? (
              <div className="space-y-10">
                {page.sections.map((section, index) => (
                  <div key={section.id}>
                    <GuideSectionBlock section={section} />
                    {index < page.sections.length - 1 ? (
                      <Separator className="mt-10 bg-border/50" />
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-12 flex flex-col gap-4 border-t border-border/50 pt-8 sm:flex-row sm:justify-between">
              {prev ? (
                <Link
                  href={getCharacterCreationPagePath(prev.slug)}
                  className="group flex flex-col gap-1 rounded-lg border border-border/50 p-4 transition-colors hover:bg-muted/30"
                >
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </span>
                  <span className="font-medium text-foreground group-hover:text-violet-200">
                    {prev.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}
              {next ? (
                <Link
                  href={getCharacterCreationPagePath(next.slug)}
                  className="group flex flex-col items-end gap-1 rounded-lg border border-border/50 p-4 text-right transition-colors hover:bg-muted/30 sm:ml-auto"
                >
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-medium text-foreground group-hover:text-violet-200">
                    {next.title}
                  </span>
                </Link>
              ) : null}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
