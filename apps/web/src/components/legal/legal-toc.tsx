"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { LegalSection } from "@kawaii/core/marketing/legal";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface LegalTocProps {
  sections: LegalSection[];
}

function TocLinkList({
  sections,
  activeId,
  onNavigate,
  className,
}: {
  sections: LegalSection[];
  activeId: string;
  onNavigate: (id: string) => void;
  className?: string;
}) {
  return (
    <nav aria-label="On this page" className={className}>
      <ul className="space-y-1">
        {sections.map((section) => {
          const isActive = activeId === section.id;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(section.id);
                }}
                className={cn(
                  "block rounded-md px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-violet-500/10 font-medium text-violet-400"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
                aria-current={isActive ? "location" : undefined}
              >
                {section.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function LegalToc({ sections }: LegalTocProps) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const sectionElements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    if (sectionElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    for (const element of sectionElements) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [sections]);

  function navigateToSection(id: string) {
    const element = document.getElementById(id);
    if (!element) return;
    element.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveId(id);
    setMobileOpen(false);
    window.history.replaceState(null, "", `#${id}`);
  }

  return (
    <>
      <div className="lg:hidden">
        <Collapsible open={mobileOpen} onOpenChange={setMobileOpen}>
          <CollapsibleTrigger className="flex w-full items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-4 py-3 text-sm font-medium">
            On this page
            <ChevronDown
              className={cn("h-4 w-4 transition-transform", mobileOpen && "rotate-180")}
              aria-hidden
            />
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 rounded-lg border border-border/60 bg-muted/10 p-2">
            <TocLinkList
              sections={sections}
              activeId={activeId}
              onNavigate={navigateToSection}
            />
          </CollapsibleContent>
        </Collapsible>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-24">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            On this page
          </p>
          <ScrollArea className="max-h-[calc(100vh-8rem)] pr-3">
            <TocLinkList
              sections={sections}
              activeId={activeId}
              onNavigate={navigateToSection}
            />
          </ScrollArea>
        </div>
      </aside>
    </>
  );
}
