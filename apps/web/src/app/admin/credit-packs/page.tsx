import { listCreditPacks } from "@kawaii/core/admin/credit-packs/service";
import { CreditPacksTable } from "@/components/admin/credit-packs-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminCreditPacksPage() {
  const packs = await listCreditPacks();

  return (
    <div>
      <AdminPageHeader
        title="Credit"
        titleAccent="Packs"
        description="Manage one-time credit top-up packs on the billing page."
      />
      <CreditPacksTable packs={packs} />
    </div>
  );
}
