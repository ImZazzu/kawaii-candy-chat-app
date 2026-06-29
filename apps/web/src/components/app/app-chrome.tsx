"use client";

import { useState } from "react";
import { AppHeader } from "./app-header";
import { AppDrawer } from "./app-drawer";
import { PaymentFailedBanner } from "@/components/billing/payment-failed-banner";

interface AppChromeProps {
  isAdmin: boolean;
  canUpgrade: boolean;
  credits: number;
  userName: string;
  userHandle?: string | null;
  showPaymentFailedBanner?: boolean;
}

export function AppChrome({
  isAdmin,
  canUpgrade,
  credits,
  userName,
  userHandle,
  showPaymentFailedBanner = false,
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
      {showPaymentFailedBanner && (
        <div className="container mx-auto px-4 pt-3">
          <PaymentFailedBanner />
        </div>
      )}
      <AppDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        canUpgrade={canUpgrade}
        userHandle={userHandle}
      />
    </>
  );
}
