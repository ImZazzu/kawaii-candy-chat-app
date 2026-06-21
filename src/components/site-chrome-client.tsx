"use client";

import { usePathname } from "next/navigation";
import { AppChrome } from "@/components/app/app-chrome";
import { AppHeader } from "@/components/app/app-header";

interface SiteChromeClientProps {
  isAdmin: boolean;
  canUpgrade: boolean;
  userName: string;
}

export function SiteChromeClient({ isAdmin, canUpgrade, userName }: SiteChromeClientProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <AppHeader isAdmin={isAdmin} showMenu={false} userName={userName} />;
  }

  return <AppChrome isAdmin={isAdmin} canUpgrade={canUpgrade} userName={userName} />;
}
