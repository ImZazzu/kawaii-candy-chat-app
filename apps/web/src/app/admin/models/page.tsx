import { listAllModels } from "@kawaii/core/admin/models/service";
import { listActivePlans } from "@kawaii/core/subscriptions/plans";
import { ModelsTable } from "@/components/admin/models-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminModelsPage() {
  const [models, plans] = await Promise.all([listAllModels(), listActivePlans()]);
  const planOptions = plans.map((p) => ({ slug: p.slug, name: p.name }));

  return (
    <div>
      <AdminPageHeader
        title="AI"
        titleAccent="Models"
        description="Add OpenRouter models and lock them behind subscription plans. Context windows sync from OpenRouter automatically."
      />
      <ModelsTable models={models} planOptions={planOptions} />
    </div>
  );
}
