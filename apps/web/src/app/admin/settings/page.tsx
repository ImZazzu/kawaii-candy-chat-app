import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PlatformSettingsForm } from "@/components/admin/platform-settings-form";
import { ensurePlatformSettings } from "@kawaii/core/admin/platform-settings/service";

export default async function AdminSettingsPage() {
  await ensurePlatformSettings();

  return (
    <div>
      <AdminPageHeader
        title="Platform"
        titleAccent="Settings"
        description="Configure signup bonus, tip limits, and default AI conversation parameters."
      />
      <PlatformSettingsForm />
    </div>
  );
}
