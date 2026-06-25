import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getBillingAccount } from "@/lib/billing/service";
import { BillingClient } from "@/components/billing/billing-client";
import { GradientText } from "@/components/gradient-text";

export default async function SettingsBillingPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const account = await getBillingAccount(session.user.id);

  const serialized = {
    ...account,
    subscription: account.subscription
      ? {
          ...account.subscription,
          currentPeriodEnd: account.subscription.currentPeriodEnd?.toISOString() ?? null,
        }
      : null,
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          <GradientText as="span">Billing</GradientText>
        </h1>
        <p className="mt-2 text-muted-foreground">
          Manage your membership. Payment details are handled at checkout on the upgrade page.
        </p>
      </div>
      <BillingClient initialAccount={serialized} />
    </div>
  );
}
