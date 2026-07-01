"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlowCard } from "@/components/glow-card";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { AdminEditSheet } from "@/components/admin/admin-edit-sheet";
import { AdminSelect } from "@/components/admin/admin-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { getStripeSyncStatus, stripeSyncLabel } from "@kawaii/core/billing/stripe-sync-status";
import { formatPlanPrice } from "@kawaii/core/billing/format-plan-price";
import { MAX_CONTEXT_TOKENS_CAP } from "@kawaii/core/chat/token-estimator";
import { toast, toastApiError } from "@/lib/toast";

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
  maxContextTokens: number;
  maxMessagesPerDay: number;
  featureBullets: string[];
  creditsIncluded: number;
  userCount: number;
  modelCount: number;
}

function parseFeatureBullets(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 10);
}

function formatFeatureBullets(bullets: string[]): string {
  return bullets.join("\n");
}

const defaultForm = {
  slug: "",
  name: "",
  description: "",
  level: 0,
  sortOrder: 0,
  maxContextTokens: 6000,
  maxMessagesPerDay: 0,
  featureBulletsText: "",
  creditsIncluded: 0,
};

export function SubscriptionsTable({ plans: initialPlans }: { plans: AdminSubscriptionPlan[] }) {
  const router = useRouter();
  const [plans, setPlans] = useState(initialPlans);
  const [savedPlans, setSavedPlans] = useState(initialPlans);
  const [editingPlan, setEditingPlan] = useState<AdminSubscriptionPlan | null>(null);
  const [editingBulletsText, setEditingBulletsText] = useState("");
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPlans(initialPlans);
    setSavedPlans(initialPlans);
  }, [initialPlans]);

  function openEdit(plan: AdminSubscriptionPlan) {
    setEditingPlan({ ...plan });
    setEditingBulletsText(formatFeatureBullets(plan.featureBullets ?? []));
  }

  function patchPlanLocal(id: string, data: Partial<AdminSubscriptionPlan>) {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
    if (editingPlan?.id === id) setEditingPlan((p) => (p ? { ...p, ...data } : p));
  }

  async function updatePlan(id: string, data: Record<string, unknown>, successMessage = "Plan updated") {
    const res = await fetch(`/api/admin/subscriptions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const updated = await res.json();
    if (!res.ok) {
      toastApiError(new Error(updated.error || "Update failed"));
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
      if (Array.isArray(updated.featureBullets)) {
        setEditingBulletsText(formatFeatureBullets(updated.featureBullets));
      }
    }
    toast.success(successMessage);
    router.refresh();
    return true;
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const featureBullets = parseFeatureBullets(form.featureBulletsText);
      const res = await fetch("/api/admin/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          description: form.description || undefined,
          featureBullets,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add plan");
      const newPlan = { ...data, userCount: 0, modelCount: 0 };
      setPlans((prev) => [...prev, newPlan]);
      setSavedPlans((prev) => [...prev, newPlan]);
      setForm(defaultForm);
      toast.success("Subscription plan added");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to add plan");
    } finally {
      setLoading(false);
    }
  }

  async function syncStripe(plan: AdminSubscriptionPlan) {
    setSyncingId(plan.id);
    await updatePlan(plan.id, { resyncStripe: true }, "Plan synced to Stripe");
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
      "maxContextTokens",
      "maxMessagesPerDay",
      "creditsIncluded",
      "priceCents",
      "billingInterval",
      "sortOrder",
    ];
    for (const field of fields) {
      if (editingPlan[field] !== saved[field]) patch[field] = editingPlan[field];
    }

    const bullets = parseFeatureBullets(editingBulletsText);
    const savedBullets = saved.featureBullets ?? [];
    if (bullets.join("\n") !== savedBullets.join("\n")) {
      patch.featureBullets = bullets;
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
    try {
      const res = await fetch(`/api/admin/subscriptions/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toastApiError(new Error(data.error || "Delete failed"));
        return;
      }
      setPlans((prev) => prev.filter((p) => p.id !== id));
      setEditingPlan(null);
      toast.success("Plan deleted");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Delete failed");
    }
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
            <Label htmlFor="maxContextTokens">Context token budget</Label>
            <Input
              id="maxContextTokens"
              type="number"
              min={1}
              max={MAX_CONTEXT_TOKENS_CAP}
              value={form.maxContextTokens}
              onChange={(e) => setForm({ ...form, maxContextTokens: parseInt(e.target.value, 10) || 6000 })}
            />
          </div>
          <div>
            <Label htmlFor="maxMessagesPerDay">Max messages / day (0 = unlimited)</Label>
            <Input
              id="maxMessagesPerDay"
              type="number"
              min={0}
              value={form.maxMessagesPerDay}
              onChange={(e) => setForm({ ...form, maxMessagesPerDay: parseInt(e.target.value, 10) || 0 })}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="featureBullets">Feature bullets (one per line)</Label>
            <Textarea
              id="featureBullets"
              value={form.featureBulletsText}
              onChange={(e) => setForm({ ...form, featureBulletsText: e.target.value })}
              rows={4}
              className="mt-1"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>{loading ? "Adding..." : "Add plan"}</Button>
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
                { label: "Context", value: `${plan.maxContextTokens.toLocaleString()} tokens` },
                { label: "Daily msgs", value: plan.maxMessagesPerDay === 0 ? "∞" : plan.maxMessagesPerDay },
                { label: "Credits", value: plan.creditsIncluded },
                { label: "Users", value: plan.userCount },
                { label: "Models", value: plan.modelCount },
              ]}
              actions={
                <Button size="sm" variant="outline" onClick={() => openEdit(plan)}>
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
              <div>
                <Label>Feature bullets (one per line)</Label>
                <Textarea
                  value={editingBulletsText}
                  onChange={(e) => setEditingBulletsText(e.target.value)}
                  rows={5}
                  className="mt-1"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Shown on upgrade cards. Leave empty to auto-generate from plan limits.
                </p>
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
                  <Label>Context token budget</Label>
                  <Input
                    type="number"
                    min={1}
                    max={MAX_CONTEXT_TOKENS_CAP}
                    value={editingPlan.maxContextTokens}
                    onChange={(e) => patchPlanLocal(editingPlan.id, { maxContextTokens: parseInt(e.target.value, 10) || 6000 })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Max messages / day</Label>
                  <Input
                    type="number"
                    min={0}
                    value={editingPlan.maxMessagesPerDay}
                    onChange={(e) => patchPlanLocal(editingPlan.id, { maxMessagesPerDay: parseInt(e.target.value, 10) || 0 })}
                    className="mt-1"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">0 = unlimited. Resets midnight UTC.</p>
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
                  <AdminSelect
                    value={editingPlan.billingInterval ?? ""}
                    onValueChange={(billingInterval) =>
                      patchPlanLocal(editingPlan.id, { billingInterval: billingInterval || null })
                    }
                    options={[
                      { value: "", label: "—" },
                      { value: "month", label: "month" },
                      { value: "year", label: "year" },
                    ]}
                    className="mt-1"
                    size="default"
                  />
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
                <Button variant="outline" onClick={() => updatePlan(editingPlan.id, { setDefault: true }, "Default plan updated")}>Set default</Button>
              ) : null}
              <Button variant="outline" disabled={editingPlan.isDefault} onClick={() => updatePlan(editingPlan.id, { isActive: !editingPlan.isActive }, editingPlan.isActive ? "Plan disabled" : "Plan enabled")}>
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
