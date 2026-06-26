"use client";

import { useState } from "react";
import { AppHeader } from "./app-header";
import { AppDrawer } from "./app-drawer";

interface AppChromeProps {
  isAdmin: boolean;
  canUpgrade: boolean;
  credits: number;
  userName: string;
  userHandle?: string | null;
}

export function AppChrome({
  isAdmin,
  canUpgrade,
  credits,
  userName,
  userHandle,
}: AppChromeProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <AppHeader
        isAdmin={isAdmin}
        showMenu
        credits={credits}
        userName={userName}
        userHandle={userHandle}
        onMenuClick={() => setDrawerOpen(true)}
      />
      <AppDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        canUpgrade={canUpgrade}
        userHandle={userHandle}
      />
    </>
  );
}
