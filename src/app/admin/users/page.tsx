import { listUsers } from "@/lib/admin/users/service";
import { listActivePlans } from "@/lib/subscriptions/plans";
import { UsersTable } from "@/components/admin/users-table";
import { GradientText } from "@/components/gradient-text";

export default async function AdminUsersPage() {
  const [users, plans] = await Promise.all([listUsers(), listActivePlans()]);
  const planOptions = plans.map((p) => ({ slug: p.slug, name: p.name }));

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">
        User <GradientText as="span">Management</GradientText>
      </h1>
      <p className="mb-8 text-muted-foreground">Manage roles, subscription tiers, and credits.</p>
      <UsersTable users={users} planOptions={planOptions} />
    </div>
  );
}
