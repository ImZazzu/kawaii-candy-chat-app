"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLogo } from "@/components/brand/site-logo";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";

export function MarketingNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 min-w-0 items-center justify-between gap-2 px-4">
        <div className="min-w-0 flex-1">
          <SiteLogo href="/" size="md" priority />
        </div>

        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          <Button variant="ghost" asChild>
            <Link href={DISCOVER_HOME}>Discover</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/login">Sign In</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Sign Up</Link>
          </Button>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:hidden">
          <Button size="sm" asChild>
            <Link href="/register">Sign Up</Link>
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="size-8"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {menuOpen ? (
        <nav className="border-t border-border/50 bg-background/95 px-4 py-3 sm:hidden">
          <div className="flex flex-col gap-1">
            <Button variant="ghost" asChild className="justify-start">
              <Link href={DISCOVER_HOME} onClick={() => setMenuOpen(false)}>
                Discover
              </Link>
            </Button>
            <Button variant="ghost" asChild className="justify-start">
              <Link href="/login" onClick={() => setMenuOpen(false)}>
                Sign In
              </Link>
            </Button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
