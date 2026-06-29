import { listActivePlans } from "@kawaii/core/subscriptions/plans";
import { UsersTable } from "@/components/admin/users-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminUsersPage() {
  const plans = await listActivePlans();
  const planOptions = plans.map((p) => ({ slug: p.slug, name: p.name, level: p.level }));

  return (
    <div>
      <AdminPageHeader
        title="User"
        titleAccent="Management"
        description="Search, filter, and manage roles, plans, and credits."
      />
      <UsersTable planOptions={planOptions} />
    </div>
  );
}
