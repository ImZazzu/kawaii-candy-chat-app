import { GradientText } from "@/components/gradient-text";
import { ProviderForm } from "@/components/admin/provider-form";

export default function AdminProvidersPage() {
  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">
        Provider <GradientText as="span">Config</GradientText>
      </h1>
      <p className="mb-8 text-muted-foreground">Configure your OpenRouter API key for bot chat.</p>
      <ProviderForm />
    </div>
  );
}
