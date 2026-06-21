import { listAllModels } from "@/lib/admin/models/service";
import { listActivePlans } from "@/lib/subscriptions/plans";
import { ModelsTable } from "@/components/admin/models-table";
import { GradientText } from "@/components/gradient-text";

export default async function AdminModelsPage() {
  const [models, plans] = await Promise.all([listAllModels(), listActivePlans()]);
  const planOptions = plans.map((p) => ({ slug: p.slug, name: p.name }));

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold tracking-tight">
        AI <GradientText as="span">Models</GradientText>
      </h1>
      <p className="mb-8 text-muted-foreground">
        Add OpenRouter models and lock them behind subscription plans. Users on a plan can access models for their level and all lower plans.
      </p>
      <ModelsTable models={models} planOptions={planOptions} />
    </div>
  );
}
