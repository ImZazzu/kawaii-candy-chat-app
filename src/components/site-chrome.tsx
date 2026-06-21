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
  const canUpgrade = await getBillingOverview(session.user.id)
    .then((o) => o.canUpgrade)
    .catch(() => false);

  return (
    <SiteChromeClient
      isAdmin={isAdmin}
      canUpgrade={canUpgrade}
      userName={session.user.name ?? session.user.email ?? "User"}
    />
  );
}
