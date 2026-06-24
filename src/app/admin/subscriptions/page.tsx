import { listPlansWithCounts } from "@/lib/admin/subscriptions/service";
import { SubscriptionsTable } from "@/components/admin/subscriptions-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminSubscriptionsPage() {
  const plans = await listPlansWithCounts();

  return (
    <div>
      <AdminPageHeader
        title="Subscription"
        titleAccent="Plans"
        description="Manage plans, Stripe pricing, model tier access, and per-plan chat memory."
      />
      <SubscriptionsTable plans={plans} />
    </div>
  );
}
