"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminDataToolbar } from "@/components/admin/admin-data-toolbar";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { Button } from "@/components/ui/button";
import { CREDIT_TRANSACTION_TYPES } from "@kawaii/core/credits/constants";

interface TxRow {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  createdAt: string;
  user: { email: string; name: string | null };
}

export function CreditsLedgerClient() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ transactions: TxRow[]; total: number; limit: number } | null>(null);

  const fetchTx = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: "25" });
    if (search.trim()) params.set("q", search.trim());
    if (type !== "all") params.set("type", type);
    const res = await fetch(`/api/admin/credits?${params}`);
    const json = await res.json();
    if (res.ok) setData(json);
  }, [search, type, page]);

  useEffect(() => {
    const t = setTimeout(fetchTx, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchTx, search]);

  const typeOptions = [
    { value: "all", label: "All types" },
    ...Object.values(CREDIT_TRANSACTION_TYPES).map((t) => ({ value: t, label: t })),
  ];

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div>
      <AdminDataToolbar
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Search user email..."
        total={data?.total}
        filters={[{ id: "type", label: "Type", value: type, onChange: (v) => { setType(v); setPage(1); }, options: typeOptions }]}
      />
      <div className="space-y-3">
        {data?.transactions.map((tx) => (
          <AdminEntityCard
            key={tx.id}
            title={tx.type}
            subtitle={tx.user.name || tx.user.email}
            meta={[
              { label: "Amount", value: tx.amount > 0 ? `+${tx.amount}` : tx.amount },
              { label: "Date", value: new Date(tx.createdAt).toLocaleString() },
            ]}
          >
            {tx.description ? <p className="mt-1 text-xs text-muted-foreground">{tx.description}</p> : null}
          </AdminEntityCard>
        ))}
      </div>
      {totalPages > 1 ? (
        <div className="mt-6 flex justify-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      ) : null}
    </div>
  );
}
