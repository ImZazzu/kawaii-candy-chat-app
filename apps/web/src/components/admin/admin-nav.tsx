"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Coins,
  Receipt,
  Cpu,
  Plug,
  Shield,
  Bot,
  MessageSquare,
  Settings,
  Home,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match?: "exact" | "prefix";
}

export interface AdminNavGroup {
  label?: string;
  items: AdminNavItem[];
}

export const adminNavGroups: AdminNavGroup[] = [
  {
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, match: "exact" }],
  },
  {
    label: "People",
    items: [{ href: "/admin/users", label: "Users", icon: Users }],
  },
  {
    label: "Monetization",
    items: [
      { href: "/admin/subscriptions", label: "Subscription plans", icon: CreditCard },
      { href: "/admin/credit-packs", label: "Credit packs", icon: Coins },
      { href: "/admin/billing", label: "Billing & subscriptions", icon: Receipt },
      { href: "/admin/credits", label: "Credit ledger", icon: Coins },
    ],
  },
  {
    label: "Platform",
    items: [
      { href: "/admin/models", label: "AI models", icon: Cpu },
      { href: "/admin/providers", label: "AI provider", icon: Plug },
      { href: "/admin/prompts", label: "Platform prompts", icon: Shield },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/characters", label: "Characters", icon: Bot },
      { href: "/admin/comments", label: "Comments", icon: MessageSquare },
    ],
  },
  {
    label: "Settings",
    items: [{ href: "/admin/settings", label: "Platform settings", icon: Settings }],
  },
];

function isActive(pathname: string, item: AdminNavItem): boolean {
  if (item.match === "exact") return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

interface AdminNavProps {
  onNavigate?: () => void;
  className?: string;
}

export function AdminNav({ onNavigate, className }: AdminNavProps) {
  const pathname = usePathname();

  return (
    <nav className={cn("flex flex-col gap-4", className)}>
      {adminNavGroups.map((group) => (
        <div key={group.label ?? "root"}>
          {group.label ? (
            <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {group.label}
            </p>
          ) : null}
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <Button
                key={item.href}
                variant="ghost"
                asChild
                className={cn(
                  "h-auto w-full justify-start gap-3 px-3 py-2 text-sm font-medium",
                  isActive(pathname, item)
                    ? "bg-violet-500/10 text-violet-300 hover:bg-violet-500/10 hover:text-violet-300"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Link href={item.href} onClick={onNavigate}>
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              </Button>
            ))}
          </div>
        </div>
      ))}
      <div className="border-t border-border/50 pt-4">
        <Button
          variant="ghost"
          asChild
          className="h-auto w-full justify-start gap-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Link href="/discover" onClick={onNavigate}>
            <Home className="h-4 w-4" />
            Back to Site
          </Link>
        </Button>
      </div>
    </nav>
  );
}
