"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { AdminDataToolbar } from "@/components/admin/admin-data-toolbar";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { AdminSelect } from "@/components/admin/admin-select";
import { CharacterStatusBadges } from "@/components/characters/character-meta-badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { discoverCharacterPath } from "@kawaii/core/navigation/paths";
import { toast, toastApiError } from "@/lib/toast";

interface CharacterRow {
  id: string;
  name: string;
  visibility: string;
  isFeatured: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  creator: { email: string; name: string | null };
  _count: { likes: number; comments: number };
}

function BadgeLegend() {
  return (
    <div className="mb-4 rounded-lg border border-border/60 bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
      <p className="mb-2 font-medium text-foreground">Badge guide</p>
      <ul className="space-y-1 text-xs sm:text-sm">
        <li>
          <span className="font-medium text-emerald-400">New</span> — automatic; created in the last 7 days
        </li>
        <li>
          <span className="font-medium text-sky-400">Updated</span> — automatic; created more than 7 days ago
          and edited in the last 7 days
        </li>
        <li>
          <span className="font-medium text-amber-400">Featured</span> — manual; toggle below; surfaces on the
          homepage featured section
        </li>
      </ul>
    </div>
  );
}

export function CharactersAdminClient() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState("all");
  const [featured, setFeatured] = useState("all");
  const [badge, setBadge] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ characters: CharacterRow[]; total: number; limit: number } | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCharacters = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "25" });
    if (search.trim()) params.set("q", search.trim());
    if (visibility !== "all") params.set("visibility", visibility);
    if (featured !== "all") params.set("featured", featured);
    if (badge !== "all") params.set("badge", badge);
    const res = await fetch(`/api/admin/characters?${params}`);
    const json = await res.json();
    if (res.ok) setData(json);
    setLoading(false);
  }, [search, visibility, featured, badge, page]);

  useEffect(() => {
    const t = setTimeout(fetchCharacters, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchCharacters, search]);

  async function patchCharacter(id: string, body: Record<string, unknown>) {
    try {
      const res = await fetch(`/api/admin/characters/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toastApiError(new Error(data.error || "Failed to update character"));
        return;
      }
      await fetchCharacters();
      toast.success("Character updated");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to update character");
    }
  }

  async function removeCharacter(id: string) {
    if (!confirm("Delete this bot?")) return;
    try {
      const res = await fetch(`/api/admin/characters/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toastApiError(new Error(data.error || "Failed to delete character"));
        return;
      }
      await fetchCharacters();
      toast.success("Character deleted");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to delete character");
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div>
      <BadgeLegend />
      <AdminDataToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search bot name or tag..."
        total={data?.total}
        filters={[
          {
            id: "visibility",
            label: "Visibility",
            value: visibility,
            onChange: (v) => {
              setVisibility(v);
              setPage(1);
            },
            options: [
              { value: "all", label: "All visibility" },
              { value: "public", label: "Public" },
              { value: "private", label: "Private" },
              { value: "unlisted", label: "Unlisted" },
            ],
          },
          {
            id: "featured",
            label: "Featured",
            value: featured,
            onChange: (v) => {
              setFeatured(v);
              setPage(1);
            },
            options: [
              { value: "all", label: "All bots" },
              { value: "featured", label: "Featured only" },
            ],
          },
          {
            id: "badge",
            label: "Badge",
            value: badge,
            onChange: (v) => {
              setBadge(v);
              setPage(1);
            },
            options: [
              { value: "all", label: "All badges" },
              { value: "new", label: "New (7d)" },
              { value: "updated", label: "Recently updated (7d)" },
            ],
          },
        ]}
      />
      {loading && !data ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : (
        <div className="space-y-3">
          {data?.characters.map((character) => (
            <AdminEntityCard
              key={character.id}
              title={character.name}
              subtitle={`by ${character.creator.name || character.creator.email}`}
              badges={
                <>
                  <Badge variant="outline">{character.visibility}</Badge>
                  <CharacterStatusBadges
                    createdAt={character.createdAt}
                    updatedAt={character.updatedAt}
                    isFeatured={character.isFeatured}
                  />
                </>
              }
              meta={[
                { label: "Likes", value: character._count.likes },
                { label: "Comments", value: character._count.comments },
                { label: "Created", value: new Date(character.createdAt).toLocaleDateString() },
                { label: "Updated", value: new Date(character.updatedAt).toLocaleDateString() },
              ]}
              actions={
                <>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={discoverCharacterPath(character.id)} target="_blank" rel="noopener noreferrer">
                      View
                    </Link>
                  </Button>
                  <AdminSelect
                    value={character.visibility}
                    onValueChange={(visibility) => patchCharacter(character.id, { visibility })}
                    options={[
                      { value: "public", label: "public" },
                      { value: "private", label: "private" },
                      { value: "unlisted", label: "unlisted" },
                    ]}
                    triggerClassName="min-w-[6rem] text-xs"
                  />
                  <Button
                    size="sm"
                    variant={character.isFeatured ? "default" : "outline"}
                    onClick={() => patchCharacter(character.id, { isFeatured: !character.isFeatured })}
                  >
                    <Sparkles className="mr-1 h-3.5 w-3.5" />
                    {character.isFeatured ? "Remove featured" : "Featured"}
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => removeCharacter(character.id)}>
                    Delete
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}
      {totalPages > 1 ? (
        <div className="mt-6 flex justify-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
