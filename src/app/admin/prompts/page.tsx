import { GradientText } from "@/components/gradient-text";
import { PlatformPromptForm } from "@/components/admin/platform-prompt-form";

export default function AdminPromptsPage() {
  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">
        Platform <GradientText as="span">Prompts</GradientText>
      </h1>
      <p className="mb-8 text-muted-foreground">
        Manage the core system prompt applied to every bot chat.
      </p>
      <PlatformPromptForm />
    </div>
  );
}
