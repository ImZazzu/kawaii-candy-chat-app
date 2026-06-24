import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { BotsAdminClient } from "@/components/admin/bots-admin-client";

export default function AdminBotsPage() {
  return (
    <div>
      <AdminPageHeader
        title="Bots"
        titleAccent="Manager"
        description="Moderate bots, change visibility, and feature characters on the homepage."
      />
      <BotsAdminClient />
    </div>
  );
}
