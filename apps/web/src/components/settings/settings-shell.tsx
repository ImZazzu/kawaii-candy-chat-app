"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { User, CreditCard, UserCircle } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const navItems = [
  { href: "/settings/profile", label: "Profile", icon: User },
  { href: "/settings/personas", label: "Personas", icon: UserCircle },
  { href: "/settings/billing", label: "Billing", icon: CreditCard },
];

export function SettingsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const activeTab =
    navItems.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
      ?.href ?? "/settings/profile";

  return (
    <div className="container mx-auto min-w-0 px-4 py-6">
      <div className="mx-auto min-w-0 max-w-2xl">
        <Tabs value={activeTab}>
          <TabsList className="mb-8 h-auto w-full justify-start gap-1 rounded-lg border border-border/50 bg-muted/20 p-1">
            {navItems.map((item) => (
              <TabsTrigger
                key={item.href}
                value={item.href}
                nativeButton={false}
                render={<Link href={item.href} />}
                className={cn(
                  "gap-2 px-4 py-2 whitespace-nowrap data-active:bg-violet-500/15 data-active:text-violet-300 data-active:shadow-sm"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
