"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Bot,
  PlusCircle,
  Settings,
  Sparkles,
  MessageSquare,
  X,
  CreditCard,
  User,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { getProfilePath } from "@kawaii/core/user/handle";
import {
  DISCOVER_CREATE,
  DISCOVER_HOME,
  DISCOVER_MINE,
  GUIDES_HOME,
} from "@kawaii/core/navigation/paths";

function buildNavItems(userHandle?: string | null) {
  const items = [
    { href: DISCOVER_HOME, label: "Discover", icon: Compass, match: "exact" as const },
    { href: "/chats", label: "Chats", icon: MessageSquare, match: "prefix" as const },
    { href: DISCOVER_MINE, label: "My Bots", icon: Bot, match: "prefix" as const },
    { href: DISCOVER_CREATE, label: "Create", icon: PlusCircle, match: "prefix" as const },
    { href: GUIDES_HOME, label: "Guides", icon: BookOpen, match: "prefix" as const },
  ];

  if (userHandle) {
    items.push({
      href: getProfilePath(userHandle),
      label: "My profile",
      icon: User,
      match: "exact" as const,
    });
  }

  items.push({
    href: "/settings/profile",
    label: "Settings",
    icon: Settings,
    match: "prefix" as const,
  });

  return items;
}

function isNavActive(pathname: string, href: string, match: "exact" | "prefix") {
  if (match === "exact") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface AppDrawerProps {
  open: boolean;
  onClose: () => void;
  canUpgrade: boolean;
  userHandle?: string | null;
}

export function AppDrawer({ open, onClose, canUpgrade, userHandle }: AppDrawerProps) {
  const pathname = usePathname();
  const navItems = buildNavItems(userHandle);

  useEffect(() => {
    if (open) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-label="Close menu"
      />
      <aside className="absolute left-0 top-0 flex h-full w-72 flex-col border-r border-border/50 bg-background shadow-xl pb-3">
        <div className="flex items-center justify-between border-b border-border/50 px-4 py-4">
          <span className="text-sm font-semibold text-gradient">Menu</span>
          <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close menu">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <p className="px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Navigate
        </p>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {navItems.map((item) => {
            const active = isNavActive(pathname, item.href, item.match);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-base",
                  active
                    ? "border border-violet-500/20 bg-violet-500/10 text-violet-300"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
          <div className="mt-auto space-y-2 border-t border-border/50 px-3 pt-3">
            {canUpgrade && (
              <Link
                href="/upgrade"
                onClick={onClose}
                className="flex items-center gap-3 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                <Sparkles className="h-4 w-4" />
                Upgrade plan
              </Link>
            )}
            <Link
              href="/settings/billing"
              onClick={onClose}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-base hover:bg-muted/50 hover:text-foreground"
            >
              <CreditCard className="h-4 w-4" />
              Billing settings
            </Link>
          </div>
        </nav>
      </aside>
    </div>
  );
}
