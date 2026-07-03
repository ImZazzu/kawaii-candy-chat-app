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
  UserCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { getProfilePath } from "@kawaii/core/user/handle";
import {
  DISCOVER_CREATE,
  DISCOVER_HOME,
  DISCOVER_MINE,
  GUIDES_HOME,
  PERSONAS_HOME,
} from "@kawaii/core/navigation/paths";

function buildNavItems(userHandle?: string | null) {
  const items = [
    { href: DISCOVER_HOME, label: "Discover", icon: Compass, match: "exact" as const },
    { href: "/chats", label: "Chats", icon: MessageSquare, match: "prefix" as const },
    { href: PERSONAS_HOME, label: "Personas", icon: UserCircle, match: "prefix" as const },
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

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent
        variant="sheet"
        showCloseButton={false}
        className="left-0 right-auto w-72 max-w-[18rem] gap-0 overflow-hidden border-y-0 border-l-0 border-r p-0 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border/50 px-4 py-4">
          <span className="text-sm font-semibold text-gradient">Menu</span>
          <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close menu">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <p className="px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Navigate
        </p>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-3">
          {navItems.map((item) => {
            const active = isNavActive(pathname, item.href, item.match);
            return (
              <Button
                key={item.href}
                variant="ghost"
                asChild
                className={cn(
                  "h-auto w-full justify-start gap-3 px-3 py-2.5 text-sm font-medium",
                  active
                    ? "border border-violet-500/20 bg-violet-500/10 text-violet-300 hover:bg-violet-500/10 hover:text-violet-300"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <Link href={item.href} onClick={onClose}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              </Button>
            );
          })}
          <div className="mt-auto space-y-2 border-t border-border/50 pt-3">
            {canUpgrade ? (
              <Button
                asChild
                className="h-auto w-full justify-start gap-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-2.5 text-sm font-medium text-white hover:opacity-90"
              >
                <Link href="/upgrade" onClick={onClose}>
                  <Sparkles className="h-4 w-4" />
                  Upgrade plan
                </Link>
              </Button>
            ) : null}
            <Button
              variant="ghost"
              asChild
              className="h-auto w-full justify-start gap-3 px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            >
              <Link href="/settings/billing" onClick={onClose}>
                <CreditCard className="h-4 w-4" />
                Billing settings
              </Link>
            </Button>
          </div>
        </nav>
      </DialogContent>
    </Dialog>
  );
}
