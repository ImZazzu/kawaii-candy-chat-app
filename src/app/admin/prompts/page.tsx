import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { PlatformPromptForm } from "@/components/admin/platform-prompt-form";

export default function AdminPromptsPage() {
  return (
    <div>
      <AdminPageHeader
        title="Platform"
        titleAccent="Prompts"
        description="Manage the core system prompt and SFW guardrail applied to every bot chat."
      />
      <PlatformPromptForm />
    </div>
  );
}
