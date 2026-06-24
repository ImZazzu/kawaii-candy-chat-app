"use client";

import { useState } from "react";
import { AppHeader } from "./app-header";
import { AppDrawer } from "./app-drawer";

interface AppChromeProps {
  isAdmin: boolean;
  canUpgrade: boolean;
  credits: number;
  userName: string;
}

export function AppChrome({ isAdmin, canUpgrade, credits, userName }: AppChromeProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <AppHeader
        isAdmin={isAdmin}
        showMenu
        credits={credits}
        userName={userName}
        onMenuClick={() => setDrawerOpen(true)}
      />
      <AppDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        canUpgrade={canUpgrade}
      />
    </>
  );
}
