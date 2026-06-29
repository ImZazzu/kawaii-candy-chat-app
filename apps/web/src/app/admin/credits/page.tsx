import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CreditsLedgerClient } from "@/components/admin/credits-ledger-client";

export default function AdminCreditsPage() {
  return (
    <div>
      <AdminPageHeader
        title="Credit"
        titleAccent="Ledger"
        description="Audit trail of credit grants, top-ups, tips, and admin adjustments."
      />
      <CreditsLedgerClient />
    </div>
  );
}
