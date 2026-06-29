"use client";

import Link from "next/link";
import { Coins, Menu } from "lucide-react";
import { CharacterAvatar } from "@/components/shared/character-avatar";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { SiteLogo } from "@/components/brand/site-logo";
import { getProfilePath } from "@kawaii/core/user/handle";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";

interface AppHeaderProps {
  isAdmin: boolean;
  showMenu: boolean;
  credits: number;
  userName?: string;
  userHandle?: string | null;
  onMenuClick?: () => void;
}

export function AppHeader({
  isAdmin,
  showMenu,
  credits,
  userName,
  userHandle,
  onMenuClick,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 min-w-0 items-center justify-between gap-2 px-4">
        <div className="min-w-0 flex-1">
          <SiteLogo href={DISCOVER_HOME} size="sm" priority />
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {userName && userHandle ? (
            <Link
              href={getProfilePath(userHandle)}
              className="hidden items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-muted/50 sm:flex"
              title="View your profile"
            >
              <CharacterAvatar name={userName} size="sm" />
              <span className="max-w-[120px] truncate text-sm text-muted-foreground hover:text-foreground">
                {userName}
              </span>
            </Link>
          ) : (
            userName && (
              <div className="hidden items-center gap-2 sm:flex">
                <CharacterAvatar name={userName} size="sm" />
                <span className="max-w-[120px] truncate text-sm text-muted-foreground">
                  {userName}
                </span>
              </div>
            )
          )}
          <Link
            href="/upgrade#credits"
            className="inline-flex items-center gap-1 rounded-md border border-border/60 bg-muted/40 px-2 py-1 text-xs transition-colors hover:bg-muted/70 sm:gap-1.5 sm:px-2.5 sm:text-sm"
            title="View billing and credits"
          >
            <Coins className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium tabular-nums">{credits.toLocaleString()}</span>
          </Link>
          {isAdmin && (
            <Button size="sm" variant="outline" className="hidden sm:inline-flex" asChild>
              <Link href="/admin">Admin</Link>
            </Button>
          )}
          <SignOutButton className="hidden sm:inline-flex" />
          {showMenu && (
            <Button size="sm" variant="outline" onClick={onMenuClick} aria-label="Open menu">
              <Menu className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
