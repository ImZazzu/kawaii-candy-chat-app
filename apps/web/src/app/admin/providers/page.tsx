import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ProviderForm } from "@/components/admin/provider-form";

export default function AdminProvidersPage() {
  return (
    <div>
      <AdminPageHeader
        title="AI"
        titleAccent="Provider"
        description="Configure your OpenRouter API key for bot chat."
      />
      <ProviderForm />
    </div>
  );
}
