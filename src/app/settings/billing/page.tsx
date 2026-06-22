import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getBillingOverview } from "@/lib/billing/service";
import { BillingClient } from "@/components/billing/billing-client";
import { StripeProvider } from "@/components/billing/stripe-provider";
import { GradientText } from "@/components/gradient-text";

export default async function SettingsBillingPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const overview = await getBillingOverview(session.user.id);

  const serialized = {
    ...overview,
    subscription: overview.subscription
      ? {
          ...overview.subscription,
          currentPeriodEnd: overview.subscription.currentPeriodEnd?.toISOString() ?? null,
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
          Manage your subscription and upgrade to unlock more AI models.
        </p>
      </div>
      <StripeProvider>
        <BillingClient initialData={serialized} />
      </StripeProvider>
    </div>
  );
}
