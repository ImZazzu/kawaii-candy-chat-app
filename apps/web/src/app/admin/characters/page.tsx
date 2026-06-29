import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CharactersAdminClient } from "@/components/admin/characters-admin-client";

export default function AdminDiscoverPage() {
  return (
    <div>
      <AdminPageHeader
        title="Characters"
        titleAccent="Manager"
        description="Moderate characters, change visibility, and feature them on the homepage."
      />
      <CharactersAdminClient />
    </div>
  );
}
