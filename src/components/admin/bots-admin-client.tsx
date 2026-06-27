"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminDataToolbar } from "@/components/admin/admin-data-toolbar";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { discoverBotPath } from "@/lib/discover/paths";

interface BotRow {
  id: string;
  name: string;
  visibility: string;
  isFeatured: boolean;
  tags: string[];
  createdAt: string;
  creator: { email: string; name: string | null };
  _count: { likes: number; comments: number };
}

export function BotsAdminClient() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ bots: BotRow[]; total: number; limit: number } | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchBots = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "25" });
    if (search.trim()) params.set("q", search.trim());
    if (visibility !== "all") params.set("visibility", visibility);
    const res = await fetch(`/api/admin/bots?${params}`);
    const json = await res.json();
    if (res.ok) setData(json);
    setLoading(false);
  }, [search, visibility, page]);

  useEffect(() => {
    const t = setTimeout(fetchBots, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchBots, search]);

  async function patchBot(id: string, body: Record<string, unknown>) {
    await fetch(`/api/admin/bots/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    await fetchBots();
    router.refresh();
  }

  async function removeBot(id: string) {
    if (!confirm("Delete this bot?")) return;
    await fetch(`/api/admin/bots/${id}`, { method: "DELETE" });
    await fetchBots();
    router.refresh();
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div>
      <AdminDataToolbar
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Search bot name or tag..."
        total={data?.total}
        filters={[{
          id: "visibility",
          label: "Visibility",
          value: visibility,
          onChange: (v) => { setVisibility(v); setPage(1); },
          options: [
            { value: "all", label: "All" },
            { value: "public", label: "Public" },
            { value: "private", label: "Private" },
            { value: "unlisted", label: "Unlisted" },
          ],
        }]}
      />
      {loading && !data ? <p className="text-sm text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {data?.bots.map((bot) => (
            <AdminEntityCard
              key={bot.id}
              title={bot.name}
              subtitle={`by ${bot.creator.name || bot.creator.email}`}
              badges={
                <>
                  <Badge variant="outline">{bot.visibility}</Badge>
                  {bot.isFeatured ? <Badge>featured</Badge> : null}
                </>
              }
              meta={[
                { label: "Likes", value: bot._count.likes },
                { label: "Comments", value: bot._count.comments },
                { label: "Created", value: new Date(bot.createdAt).toLocaleDateString() },
              ]}
              actions={
                <>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={discoverBotPath(bot.id)} target="_blank" rel="noopener noreferrer">
                      View
                    </Link>
                  </Button>
                  <select
                    value={bot.visibility}
                    onChange={(e) => patchBot(bot.id, { visibility: e.target.value })}
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                  >
                    <option value="public">public</option>
                    <option value="private">private</option>
                    <option value="unlisted">unlisted</option>
                  </select>
                  <Button size="sm" variant="outline" onClick={() => patchBot(bot.id, { isFeatured: !bot.isFeatured })}>
                    {bot.isFeatured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => removeBot(bot.id)}>Delete</Button>
                </>
              }
            />
          ))}
        </div>
      )}
      {totalPages > 1 ? (
        <div className="mt-6 flex justify-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
          <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      ) : null}
    </div>
  );
}
