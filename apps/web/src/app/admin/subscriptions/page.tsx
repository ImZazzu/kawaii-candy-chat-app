import { listPlansWithCounts } from "@kawaii/core/admin/subscriptions/service";
import { SubscriptionsTable } from "@/components/admin/subscriptions-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminSubscriptionsPage() {
  const plans = await listPlansWithCounts();

  return (
    <div>
      <AdminPageHeader
        title="Subscription"
        titleAccent="Plans"
        description="Manage plans, Stripe pricing, token context budgets, daily message caps, and upgrade card copy."
      />
      <SubscriptionsTable plans={plans} />
    </div>
  );
}
