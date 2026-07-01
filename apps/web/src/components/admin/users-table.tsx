"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminDataToolbar } from "@/components/admin/admin-data-toolbar";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { AdminSelect } from "@/components/admin/admin-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast, toastApiError } from "@/lib/toast";

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  handle: string | null;
  role: string;
  subscriptionTier: string;
  credits: number;
  emailVerified: string | null;
  nsfwEnabled: boolean;
  createdAt: string;
  _count: { characters: number; conversations: number };
}

interface UsersResponse {
  users: AdminUser[];
  total: number;
  page: number;
  limit: number;
}

export function UsersTable({ planOptions }: { planOptions: { slug: string; name: string; level?: number }[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [plan, setPlan] = useState("all");
  const [sort, setSort] = useState("createdAt_desc");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<UsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [creditDrafts, setCreditDrafts] = useState<Record<string, string>>({});
  const [membershipDaysDrafts, setMembershipDaysDrafts] = useState<Record<string, string>>({});

  const defaultMembershipDays = "30";

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: "25",
      sort,
    });
    if (search.trim()) params.set("q", search.trim());
    if (role !== "all") params.set("role", role);
    if (plan !== "all") params.set("plan", plan);

    const res = await fetch(`/api/admin/users?${params}`);
    const json = await res.json();
    if (res.ok) setData(json);
    setLoading(false);
  }, [search, role, plan, sort, page]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchUsers, search]);

  async function updateUser(id: string, body: Record<string, unknown>) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toastApiError(new Error(data.error || "Update failed"));
        return;
      }
      await fetchUsers();
      toast.success("User updated");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Update failed");
    } finally {
      setSavingId(null);
    }
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div>
      <AdminDataToolbar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search email, name, or handle..."
        total={data?.total}
        filters={[
          {
            id: "role",
            label: "Role",
            value: role,
            onChange: (v) => {
              setRole(v);
              setPage(1);
            },
            options: [
              { value: "all", label: "All roles" },
              { value: "user", label: "User" },
              { value: "admin", label: "Admin" },
            ],
          },
          {
            id: "plan",
            label: "Plan",
            value: plan,
            onChange: (v) => {
              setPlan(v);
              setPage(1);
            },
            options: [
              { value: "all", label: "All plans" },
              ...planOptions.map((p) => ({ value: p.slug, label: p.name })),
            ],
          },
        ]}
        sort={{
          id: "sort",
          label: "Sort",
          value: sort,
          onChange: setSort,
          options: [
            { value: "createdAt_desc", label: "Newest first" },
            { value: "createdAt_asc", label: "Oldest first" },
            { value: "credits_desc", label: "Most credits" },
            { value: "name_asc", label: "Name A–Z" },
          ],
        }}
      />

      {loading && !data ? (
        <p className="text-sm text-muted-foreground">Loading users...</p>
      ) : (
        <div className="space-y-3">
          {data?.users.map((user) => (
            <AdminEntityCard
              key={user.id}
              title={user.name || "Unnamed"}
              subtitle={user.email}
              badges={
                <>
                  <Badge variant={user.role === "admin" ? "default" : "secondary"}>{user.role}</Badge>
                  <Badge variant="outline">{user.subscriptionTier}</Badge>
                  {!user.emailVerified ? <Badge variant="secondary">unverified</Badge> : null}
                </>
              }
              meta={[
                { label: "Credits", value: user.credits },
                { label: "Bots", value: user._count.characters },
                { label: "Chats", value: user._count.conversations },
                { label: "Joined", value: new Date(user.createdAt).toLocaleDateString() },
              ]}
              actions={
                <>
                  <AdminSelect
                    value={user.role}
                    disabled={savingId === user.id}
                    onValueChange={(role) => updateUser(user.id, { role })}
                    options={[
                      { value: "user", label: "user" },
                      { value: "admin", label: "admin" },
                    ]}
                    triggerClassName="w-[5.5rem] text-xs"
                  />
                  <AdminSelect
                    value={user.subscriptionTier}
                    disabled={savingId === user.id}
                    onValueChange={(slug) => {
                      const plan = planOptions.find((p) => p.slug === slug);
                      const isPaid = (plan?.level ?? 0) > 0;
                      const body: Record<string, unknown> = { subscriptionTier: slug };
                      if (isPaid) {
                        body.membershipDays =
                          parseInt(
                            membershipDaysDrafts[user.id] ?? defaultMembershipDays,
                            10
                          ) || 30;
                      }
                      updateUser(user.id, body);
                    }}
                    options={planOptions.map((p) => ({ value: p.slug, label: p.name }))}
                    triggerClassName="min-w-[6rem] text-xs"
                  />
                  <Input
                    type="number"
                    min={1}
                    max={3650}
                    title="Membership days (paid plans)"
                    placeholder="Days"
                    className="h-8 w-16 text-xs"
                    value={membershipDaysDrafts[user.id] ?? defaultMembershipDays}
                    onChange={(e) =>
                      setMembershipDaysDrafts((d) => ({ ...d, [user.id]: e.target.value }))
                    }
                    disabled={savingId === user.id}
                  />
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      min={0}
                      className="h-8 w-20 text-xs"
                      value={creditDrafts[user.id] ?? String(user.credits)}
                      onChange={(e) => setCreditDrafts((d) => ({ ...d, [user.id]: e.target.value }))}
                      disabled={savingId === user.id}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8"
                      disabled={savingId === user.id}
                      onClick={() =>
                        updateUser(user.id, {
                          credits: parseInt(creditDrafts[user.id] ?? String(user.credits), 10) || 0,
                        })
                      }
                    >
                      Save
                    </Button>
                  </div>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/admin/users/${user.id}`}>Details</Link>
                  </Button>
                </>
              }
            />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
          <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
