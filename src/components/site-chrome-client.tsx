"use client";

import { usePathname } from "next/navigation";
import { AppChrome } from "@/components/app/app-chrome";
import { AppHeader } from "@/components/app/app-header";

interface SiteChromeClientProps {
  isAdmin: boolean;
  canUpgrade: boolean;
  credits: number;
  userName: string;
  userHandle?: string | null;
}

export function SiteChromeClient({
  isAdmin,
  canUpgrade,
  credits,
  userName,
  userHandle,
}: SiteChromeClientProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <AppHeader
        isAdmin={isAdmin}
        showMenu={false}
        credits={credits}
        userName={userName}
        userHandle={userHandle}
      />
    );
  }

  return (
    <AppChrome
      isAdmin={isAdmin}
      canUpgrade={canUpgrade}
      credits={credits}
      userName={userName}
      userHandle={userHandle}
    />
  );
}
