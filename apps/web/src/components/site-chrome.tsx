import { auth, isAdminSession } from "@/lib/auth";
import { getBillingOverview } from "@kawaii/core/billing/service";
import { getUserHandleById } from "@kawaii/core/user/profile";
import { MarketingNavbar } from "@/components/marketing/marketing-navbar";
import { SiteChromeClient } from "@/components/site-chrome-client";

export async function SiteChrome() {
  const session = await auth();

  if (!session?.user?.id) {
    return <MarketingNavbar />;
  }

  const isAdmin = isAdminSession(session);
  const [billingOverview, userHandle] = await Promise.all([
    getBillingOverview(session.user.id).catch(() => null),
    session.user.handle
      ? Promise.resolve(session.user.handle)
      : getUserHandleById(session.user.id),
  ]);

  return (
    <SiteChromeClient
      isAdmin={isAdmin}
      canUpgrade={billingOverview?.canUpgrade ?? false}
      credits={billingOverview?.credits ?? 0}
      userName={session.user.name ?? session.user.email ?? "User"}
      userHandle={userHandle}
      showPaymentFailedBanner={billingOverview?.showPaymentFailedBanner ?? false}
    />
  );
}
