"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { GuideCollection } from "@kawaii/core/marketing/guides";
import { getCharacterCreationPagePath } from "@kawaii/core/marketing/guides";

interface GuideNavProps {
  collection: GuideCollection;
  className?: string;
  onNavigate?: () => void;
}

export function GuideNav({ collection, className, onNavigate }: GuideNavProps) {
  const pathname = usePathname();

  return (
    <nav className={cn("space-y-1", className)} aria-label="Guide pages">
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {collection.title}
      </p>
      {collection.pages.map((page) => {
        const href = getCharacterCreationPagePath(page.slug);
        const active = pathname === href;
        return (
          <Link
            key={page.slug || "index"}
            href={href}
            onClick={onNavigate}
            className={cn(
              "block rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-violet-500/15 font-medium text-violet-200"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
          >
            {page.title}
          </Link>
        );
      })}
    </nav>
  );
}
