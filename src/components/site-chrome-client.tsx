"use client";

import { usePathname } from "next/navigation";
import { AppChrome } from "@/components/app/app-chrome";
import { AppHeader } from "@/components/app/app-header";
import { PaymentFailedBanner } from "@/components/billing/payment-failed-banner";

interface SiteChromeClientProps {
  isAdmin: boolean;
  canUpgrade: boolean;
  credits: number;
  userName: string;
  userHandle?: string | null;
  showPaymentFailedBanner?: boolean;
}

export function SiteChromeClient({
  isAdmin,
  canUpgrade,
  credits,
  userName,
  userHandle,
  showPaymentFailedBanner = false,
}: SiteChromeClientProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <>
        <AppHeader
          isAdmin={isAdmin}
          showMenu={false}
          credits={credits}
          userName={userName}
          userHandle={userHandle}
        />
        {showPaymentFailedBanner && (
          <div className="container mx-auto px-4 pt-3">
            <PaymentFailedBanner />
          </div>
        )}
      </>
    );
  }

  return (
    <AppChrome
      isAdmin={isAdmin}
      canUpgrade={canUpgrade}
      credits={credits}
      userName={userName}
      userHandle={userHandle}
      showPaymentFailedBanner={showPaymentFailedBanner}
    />
  );
}
