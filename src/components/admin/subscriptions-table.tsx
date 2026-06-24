"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlowCard } from "@/components/glow-card";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { AdminEditSheet } from "@/components/admin/admin-edit-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { getStripeSyncStatus, stripeSyncLabel } from "@/lib/billing/stripe-sync-status";
import { formatPlanPrice } from "@/lib/billing/format-plan-price";

export interface AdminSubscriptionPlan {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  level: number;
  priceCents: number | null;
  billingInterval: string | null;
  stripeProductId: string | null;
  stripePriceId: string | null;
  isDefault: boolean;
  isActive: boolean;
  sortOrder: number;
  maxContextMessages: number;
  creditsIncluded: number;
  userCount: number;
  modelCount: number;
}

export function SubscriptionsTable({ plans: initialPlans }: { plans: AdminSubscriptionPlan[] }) {
  const router = useRouter();
  const [plans, setPlans] = useState(initialPlans);
  const [savedPlans, setSavedPlans] = useState(initialPlans);
  const [editingPlan, setEditingPlan] = useState<AdminSubscriptionPlan | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    slug: "",
    name: "",
    description: "",
    level: 0,
    sortOrder: 0,
    maxContextMessages: 40,
    creditsIncluded: 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPlans(initialPlans);
    setSavedPlans(initialPlans);
  }, [initialPlans]);

  function patchPlanLocal(id: string, data: Partial<AdminSubscriptionPlan>) {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
    if (editingPlan?.id === id) setEditingPlan((p) => (p ? { ...p, ...data } : p));
  }

  async function updatePlan(id: string, data: Record<string, unknown>) {
    const res = await fetch(`/api/admin/subscriptions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const updated = await res.json();
    if (!res.ok) {
      alert(updated.error || "Update failed");
      return false;
    }

    setPlans((prev) =>
      prev.map((p) => {
        if (p.id === id) return { ...p, ...updated, userCount: p.userCount, modelCount: p.modelCount };
        if (data.setDefault) return { ...p, isDefault: p.id === id };
        return p;
      })
    );
    setSavedPlans((prev) =>
      prev.map((p) => {
        if (p.id === id) return { ...p, ...updated, userCount: p.userCount, modelCount: p.modelCount };
        if (data.setDefault) return { ...p, isDefault: p.id === id };
        return p;
      })
    );
    if (editingPlan?.id === id) {
      setEditingPlan((p) =>
        p ? { ...p, ...updated, userCount: p.userCount, modelCount: p.modelCount } : p
      );
    }
    router.refresh();
    return true;
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, description: form.description || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add plan");
      const newPlan = { ...data, userCount: 0, modelCount: 0 };
      setPlans((prev) => [...prev, newPlan]);
      setSavedPlans((prev) => [...prev, newPlan]);
      setForm({ slug: "", name: "", description: "", level: 0, sortOrder: 0, maxContextMessages: 40, creditsIncluded: 0 });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  async function syncStripe(plan: AdminSubscriptionPlan) {
    setSyncingId(plan.id);
    await updatePlan(plan.id, { resyncStripe: true });
    setSyncingId(null);
  }

  async function saveEditingPlan() {
    if (!editingPlan) return;
    const saved = savedPlans.find((p) => p.id === editingPlan.id);
    if (!saved) return;
    const patch: Record<string, unknown> = {};
    const fields: (keyof AdminSubscriptionPlan)[] = [
      "name",
      "description",
      "level",
      "maxContextMessages",
      "creditsIncluded",
      "priceCents",
      "billingInterval",
      "sortOrder",
    ];
    for (const field of fields) {
      if (editingPlan[field] !== saved[field]) patch[field] = editingPlan[field];
    }
    if (Object.keys(patch).length === 0) {
      setEditingPlan(null);
      return;
    }
    const ok = await updatePlan(editingPlan.id, patch);
    if (ok) setEditingPlan(null);
  }

  async function removePlan(id: string) {
    if (!confirm("Delete this subscription plan?")) return;
    const res = await fetch(`/api/admin/subscriptions/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Delete failed");
      return;
    }
    setPlans((prev) => prev.filter((p) => p.id !== id));
    setEditingPlan(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <GlowCard className="p-6">
        <h2 className="mb-2 text-lg font-semibold">Add subscription plan</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          New users start on the default plan ({plans.find((p) => p.isDefault)?.name ?? "Free"}).
        </p>
        <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })} required />
          </div>
          <div>
            <Label htmlFor="name">Display name</Label>
            <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="level">Access level</Label>
            <Input id="level" type="number" min={0} value={form.level} onChange={(e) => setForm({ ...form, level: parseInt(e.target.value, 10) || 0 })} />
          </div>
          <div>
            <Label htmlFor="maxContextMessages">Chat memory</Label>
            <Input id="maxContextMessages" type="number" min={1} max={500} value={form.maxContextMessages} onChange={(e) => setForm({ ...form, maxContextMessages: parseInt(e.target.value, 10) || 40 })} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>{loading ? "Adding..." : "Add plan"}</Button>
            {error ? <p className="mt-2 text-sm text-red-400">{error}</p> : null}
          </div>
        </form>
      </GlowCard>

      <div className="space-y-3">
        {plans.map((plan) => {
          const stripeStatus = getStripeSyncStatus(plan);
          return (
            <AdminEntityCard
              key={plan.id}
              title={plan.name}
              subtitle={plan.slug}
              badges={
                <>
                  {plan.isDefault ? <Badge>default</Badge> : null}
                  <Badge variant={plan.isActive ? "default" : "secondary"}>{plan.isActive ? "active" : "inactive"}</Badge>
                  <Badge variant="outline">{stripeSyncLabel(stripeStatus)}</Badge>
                </>
              }
              meta={[
                { label: "Price", value: formatPlanPrice(plan.priceCents, plan.billingInterval) },
                { label: "Level", value: plan.level },
                { label: "Memory", value: `${plan.maxContextMessages} msgs` },
                { label: "Credits", value: plan.creditsIncluded },
                { label: "Users", value: plan.userCount },
                { label: "Models", value: plan.modelCount },
              ]}
              actions={
                <Button size="sm" variant="outline" onClick={() => setEditingPlan({ ...plan })}>
                  Edit plan
                </Button>
              }
            />
          );
        })}
      </div>

      <AdminEditSheet
        open={editingPlan !== null}
        onOpenChange={(open) => !open && setEditingPlan(null)}
        title={editingPlan ? `Edit ${editingPlan.name}` : "Edit plan"}
        description="Changes save to the database and sync paid plans to Stripe."
      >
        {editingPlan ? (
          <div className="space-y-6">
            <section className="space-y-3">
              <h4 className="text-sm font-semibold">Identity</h4>
              <div>
                <Label>Slug</Label>
                <Input value={editingPlan.slug} disabled className="mt-1 font-mono text-muted-foreground" />
              </div>
              <div>
                <Label>Name</Label>
                <Input value={editingPlan.name} onChange={(e) => patchPlanLocal(editingPlan.id, { name: e.target.value })} className="mt-1" />
              </div>
              <div>
                <Label>Description</Label>
                <Input value={editingPlan.description ?? ""} onChange={(e) => patchPlanLocal(editingPlan.id, { description: e.target.value || null })} className="mt-1" />
              </div>
            </section>
            <section className="space-y-3">
              <h4 className="text-sm font-semibold">Access</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Level</Label>
                  <Input type="number" min={0} value={editingPlan.level} onChange={(e) => patchPlanLocal(editingPlan.id, { level: parseInt(e.target.value, 10) || 0 })} className="mt-1" />
                </div>
                <div>
                  <Label>Sort order</Label>
                  <Input type="number" value={editingPlan.sortOrder} onChange={(e) => patchPlanLocal(editingPlan.id, { sortOrder: parseInt(e.target.value, 10) || 0 })} className="mt-1" />
                </div>
                <div>
                  <Label>Chat memory</Label>
                  <Input type="number" min={1} max={500} value={editingPlan.maxContextMessages} onChange={(e) => patchPlanLocal(editingPlan.id, { maxContextMessages: parseInt(e.target.value, 10) || 40 })} className="mt-1" />
                </div>
                <div>
                  <Label>Credits / period</Label>
                  <Input type="number" min={0} value={editingPlan.creditsIncluded} onChange={(e) => patchPlanLocal(editingPlan.id, { creditsIncluded: parseInt(e.target.value, 10) || 0 })} className="mt-1" />
                </div>
              </div>
            </section>
            <section className="space-y-3">
              <h4 className="text-sm font-semibold">Pricing</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Price (cents)</Label>
                  <Input type="number" min={0} value={editingPlan.priceCents ?? ""} onChange={(e) => patchPlanLocal(editingPlan.id, { priceCents: e.target.value === "" ? null : parseInt(e.target.value, 10) || 0 })} className="mt-1" />
                </div>
                <div>
                  <Label>Interval</Label>
                  <select value={editingPlan.billingInterval ?? ""} onChange={(e) => patchPlanLocal(editingPlan.id, { billingInterval: e.target.value || null })} className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                    <option value="">—</option>
                    <option value="month">month</option>
                    <option value="year">year</option>
                  </select>
                </div>
              </div>
              {getStripeSyncStatus(editingPlan) === "pending" ? (
                <Button size="sm" variant="outline" disabled={syncingId === editingPlan.id} onClick={() => syncStripe(editingPlan)}>
                  {syncingId === editingPlan.id ? "Syncing..." : "Sync to Stripe"}
                </Button>
              ) : null}
            </section>
            <section className="flex flex-wrap gap-2 border-t border-border/50 pt-4">
              <Button onClick={saveEditingPlan}>Save changes</Button>
              {!editingPlan.isDefault ? (
                <Button variant="outline" onClick={() => updatePlan(editingPlan.id, { setDefault: true })}>Set default</Button>
              ) : null}
              <Button variant="outline" disabled={editingPlan.isDefault} onClick={() => updatePlan(editingPlan.id, { isActive: !editingPlan.isActive })}>
                {editingPlan.isActive ? "Disable" : "Enable"}
              </Button>
              {!editingPlan.isDefault ? (
                <Button variant="destructive" onClick={() => removePlan(editingPlan.id)}>Delete</Button>
              ) : null}
            </section>
          </div>
        ) : null}
      </AdminEditSheet>
    </div>
  );
}
