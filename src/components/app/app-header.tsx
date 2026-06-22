"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { BotAvatar } from "@/components/shared/bot-avatar";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { BRAND_LOGO } from "@/lib/brand";

interface AppHeaderProps {
  isAdmin: boolean;
  showMenu: boolean;
  userName?: string;
  onMenuClick?: () => void;
}

export function AppHeader({ isAdmin, showMenu, userName, onMenuClick }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link href="/dashboard" className="text-sm font-semibold tracking-tight text-gradient">
          {BRAND_LOGO}
        </Link>

        <div className="flex items-center gap-2">
          {userName && (
            <div className="hidden items-center gap-2 sm:flex">
              <BotAvatar name={userName} size="sm" />
              <span className="max-w-[120px] truncate text-sm text-muted-foreground">{userName}</span>
            </div>
          )}
          {showMenu && (
            <Button size="sm" variant="outline" onClick={onMenuClick} aria-label="Open menu">
              <Menu className="h-4 w-4" />
            </Button>
          )}
          {isAdmin && (
            <Button size="sm" variant="outline" asChild>
              <Link href="/admin">Admin</Link>
            </Button>
          )}
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
