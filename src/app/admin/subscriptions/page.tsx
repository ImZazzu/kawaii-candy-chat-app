import { listPlansWithCounts } from "@/lib/admin/subscriptions/service";
import { SubscriptionsTable } from "@/components/admin/subscriptions-table";
import { GradientText } from "@/components/gradient-text";

export default async function AdminSubscriptionsPage() {
  const plans = await listPlansWithCounts();

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">
        <GradientText as="span">Subscriptions</GradientText>
      </h1>
        <p className="mb-8 text-muted-foreground">
        Manage subscription plans, Stripe pricing, model tier access, and per-plan chat memory limits. New users start on the default plan (free).
      </p>
      <SubscriptionsTable plans={plans} />
    </div>
  );
}
