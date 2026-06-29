"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminDataToolbar } from "@/components/admin/admin-data-toolbar";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { Button } from "@/components/ui/button";

interface CommentRow {
  id: string;
  content: string;
  createdAt: string;
  user: { email: string; name: string | null };
  character: { name: string };
}

export function CommentsAdminClient() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ comments: CommentRow[]; total: number; limit: number } | null>(null);

  const fetchComments = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: "25" });
    if (search.trim()) params.set("q", search.trim());
    const res = await fetch(`/api/admin/comments?${params}`);
    const json = await res.json();
    if (res.ok) setData(json);
  }, [search, page]);

  useEffect(() => {
    const t = setTimeout(fetchComments, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchComments, search]);

  async function removeComment(id: string) {
    if (!confirm("Delete this comment?")) return;
    await fetch(`/api/admin/comments?id=${id}`, { method: "DELETE" });
    await fetchComments();
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div>
      <AdminDataToolbar search={search} onSearchChange={(v) => { setSearch(v); setPage(1); }} searchPlaceholder="Search comment or email..." total={data?.total} />
      <div className="space-y-3">
        {data?.comments.map((c) => (
          <AdminEntityCard
            key={c.id}
            title={c.character.name}
            subtitle={c.user.name || c.user.email}
            meta={[{ label: "Posted", value: new Date(c.createdAt).toLocaleString() }]}
            actions={<Button size="sm" variant="destructive" onClick={() => removeComment(c.id)}>Delete</Button>}
          >
            <p className="mt-2 text-sm text-muted-foreground">{c.content}</p>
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
