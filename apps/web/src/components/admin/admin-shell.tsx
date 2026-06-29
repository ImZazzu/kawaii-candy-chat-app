"use client";

import { LayoutDashboard } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminMobileNav } from "@/components/admin/admin-mobile-nav";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="container mx-auto flex min-h-[calc(100vh-4rem)] gap-6 px-4 py-6">
      <aside className="hidden w-56 shrink-0 md:block lg:w-64">
        <div className="sticky top-20">
          <div className="mb-4 flex items-center gap-2 px-2 text-lg font-bold text-gradient">
            <LayoutDashboard className="h-5 w-5" />
            Admin
          </div>
          <AdminNav />
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-x-hidden">
        <div className="mb-4 md:hidden">
          <AdminMobileNav />
        </div>
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
