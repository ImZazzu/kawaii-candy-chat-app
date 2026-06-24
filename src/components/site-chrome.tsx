import { auth, isAdminSession } from "@/lib/auth";
import { getBillingOverview } from "@/lib/billing/service";
import { MarketingNavbar } from "@/components/marketing/marketing-navbar";
import { SiteChromeClient } from "@/components/site-chrome-client";

export async function SiteChrome() {
  const session = await auth();

  if (!session?.user?.id) {
    return <MarketingNavbar />;
  }

  const isAdmin = isAdminSession(session);
  const billingOverview = await getBillingOverview(session.user.id).catch(() => null);

  return (
    <SiteChromeClient
      isAdmin={isAdmin}
      canUpgrade={billingOverview?.canUpgrade ?? false}
      credits={billingOverview?.credits ?? 0}
      userName={session.user.name ?? session.user.email ?? "User"}
    />
  );
}
