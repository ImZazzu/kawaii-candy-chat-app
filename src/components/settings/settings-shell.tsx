"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { User, CreditCard } from "lucide-react";

const navItems = [
  { href: "/settings/profile", label: "Profile", icon: User },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
];

export function SettingsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isBilling = pathname.startsWith("/settings/billing");

  return (
    <div className="container mx-auto min-w-0 px-4 py-6">
      <div className={cn("mx-auto min-w-0", isBilling ? "max-w-5xl" : "max-w-2xl")}>
        <nav
          className="mb-8 inline-flex gap-1 rounded-lg border border-border/50 bg-muted/20 p-1"
          aria-label="Settings sections"
        >
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-violet-500/15 text-violet-300 shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
