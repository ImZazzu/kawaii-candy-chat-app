import { listBillingSubscriptions } from "@kawaii/core/admin/billing-subscriptions/repository";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { Badge } from "@/components/ui/badge";

export default async function AdminBillingPage() {
  const subscriptions = await listBillingSubscriptions();

  return (
    <div>
      <AdminPageHeader
        title="Billing &"
        titleAccent="Subscriptions"
        description="Active Stripe subscriptions across all users (read-only)."
      />
      <div className="space-y-3">
        {subscriptions.map((sub) => (
          <AdminEntityCard
            key={sub.id}
            title={sub.user.name || sub.user.email}
            subtitle={sub.user.email}
            badges={
              <>
                <Badge>{sub.status}</Badge>
                <Badge variant="outline">{sub.planSlug}</Badge>
                {sub.cancelAtPeriodEnd ? <Badge variant="secondary">cancels at period end</Badge> : null}
              </>
            }
            meta={[
              {
                label: "Renews / ends",
                value: sub.currentPeriodEnd
                  ? new Date(sub.currentPeriodEnd).toLocaleDateString()
                  : "—",
              },
              {
                label: "Stripe customer",
                value: sub.user.stripeCustomerId ?? "—",
              },
            ]}
          />
        ))}
        {subscriptions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active billing subscriptions.</p>
        ) : null}
      </div>
    </div>
  );
}
