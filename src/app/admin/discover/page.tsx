import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { BotsAdminClient } from "@/components/admin/bots-admin-client";

export default function AdminDiscoverPage() {
  return (
    <div>
      <AdminPageHeader
        title="Characters"
        titleAccent="Manager"
        description="Moderate characters, change visibility, and feature them on the homepage."
      />
      <BotsAdminClient />
    </div>
  );
}
