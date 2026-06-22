"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { getStripeSyncStatus } from "@/lib/billing/stripe-sync-status";

function stripeSyncLabel(plan: AdminSubscriptionPlan): string {
  const status = getStripeSyncStatus(plan);
  if (status === "free") return "Free plan";
  if (status === "synced") return "Stripe synced";
  return "Sync pending";
}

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
  userCount: number;
  modelCount: number;
}

export function SubscriptionsTable({ plans: initialPlans }: { plans: AdminSubscriptionPlan[] }) {
  const router = useRouter();
  const [plans, setPlans] = useState(initialPlans);
  const [savedPlans, setSavedPlans] = useState(initialPlans);
  const [form, setForm] = useState({
    slug: "",
    name: "",
    description: "",
    level: 0,
    sortOrder: 0,
    maxContextMessages: 40,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPlans(initialPlans);
    setSavedPlans(initialPlans);
  }, [initialPlans]);

  function patchPlanLocal(id: string, data: Partial<AdminSubscriptionPlan>) {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          description: form.description || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add plan");
      const newPlan = { ...data, userCount: 0, modelCount: 0 };
      setPlans((prev) => [...prev, newPlan]);
      setSavedPlans((prev) => [...prev, newPlan]);
      setForm({ slug: "", name: "", description: "", level: 0, sortOrder: 0, maxContextMessages: 40 });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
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
        if (p.id === id) return { ...p, ...updated };
        if (data.setDefault) return { ...p, isDefault: p.id === id };
        return p;
      })
    );
    setSavedPlans((prev) =>
      prev.map((p) => {
        if (p.id === id) return { ...p, ...updated };
        if (data.setDefault) return { ...p, isDefault: p.id === id };
        return p;
      })
    );
    router.refresh();
    return true;
  }

  async function saveFieldIfChanged(
    plan: AdminSubscriptionPlan,
    field: keyof AdminSubscriptionPlan,
    value: string | number | null
  ) {
    const saved = savedPlans.find((p) => p.id === plan.id);
    if (!saved || saved[field] === value) return;

    const ok = await updatePlan(plan.id, { [field]: value });
    if (!ok) {
      patchPlanLocal(plan.id, { [field]: saved[field] as never });
    }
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
    setSavedPlans((prev) => prev.filter((p) => p.id !== id));
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <GlowCard className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Add Subscription Plan</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Higher access levels unlock models locked to that plan and all lower plans. Set price in cents and billing interval — Stripe products and prices are created automatically. Chat memory sets how many prior messages are sent to the AI per conversation (1–500). New users are assigned the default plan (currently{" "}
          {plans.find((p) => p.isDefault)?.name ?? "Free"}). Paid plans need a Stripe Price ID from your Stripe Dashboard.
        </p>
        <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
              placeholder="enterprise"
              required
            />
          </div>
          <div>
            <Label htmlFor="name">Display Name</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Enterprise"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What this plan includes"
            />
          </div>
          <div>
            <Label htmlFor="level">Access Level</Label>
            <Input
              id="level"
              type="number"
              min={0}
              value={form.level}
              onChange={(e) => setForm({ ...form, level: parseInt(e.target.value, 10) || 0 })}
            />
          </div>
          <div>
            <Label htmlFor="sortOrder">Sort Order</Label>
            <Input
              id="sortOrder"
              type="number"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value, 10) || 0 })}
            />
          </div>
          <div>
            <Label htmlFor="maxContextMessages">Chat Memory (messages)</Label>
            <Input
              id="maxContextMessages"
              type="number"
              min={1}
              max={500}
              value={form.maxContextMessages}
              onChange={(e) =>
                setForm({ ...form, maxContextMessages: parseInt(e.target.value, 10) || 40 })
              }
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Plan"}
            </Button>
            {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
          </div>
        </form>
      </GlowCard>

      <GlowCard className="overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-border/50 bg-muted/30">
            <tr>
              <th className="px-4 py-3 text-left">Plan</th>
              <th className="px-4 py-3 text-left">Slug</th>
              <th className="px-4 py-3 text-left">Level</th>
              <th className="px-4 py-3 text-left">Chat memory</th>
              <th className="px-4 py-3 text-left">Price</th>
              <th className="px-4 py-3 text-left">Stripe</th>
              <th className="px-4 py-3 text-left">Users</th>
              <th className="px-4 py-3 text-left">Models</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left"></th>
            </tr>
          </thead>
          <tbody>
            {plans.map((plan) => (
              <tr key={plan.id} className="border-b border-border/30 last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Input
                      value={plan.name}
                      onChange={(e) => patchPlanLocal(plan.id, { name: e.target.value })}
                      onBlur={(e) => saveFieldIfChanged(plan, "name", e.target.value)}
                      className="max-w-[160px]"
                    />
                    {plan.isDefault && <Badge variant="default">default</Badge>}
                  </div>
                  {plan.description && (
                    <p className="mt-1 max-w-xs text-xs text-muted-foreground">{plan.description}</p>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-muted-foreground">{plan.slug}</td>
                <td className="px-4 py-3">
                  <Input
                    type="number"
                    min={0}
                    value={plan.level}
                    className="w-20"
                    onChange={(e) =>
                      patchPlanLocal(plan.id, { level: parseInt(e.target.value, 10) || 0 })
                    }
                    onBlur={(e) => {
                      const level = parseInt(e.target.value, 10);
                      if (!Number.isNaN(level)) saveFieldIfChanged(plan, "level", level);
                    }}
                  />
                </td>
                <td className="px-4 py-3">
                  <Input
                    type="number"
                    min={1}
                    max={500}
                    value={plan.maxContextMessages}
                    className="w-20"
                    onChange={(e) =>
                      patchPlanLocal(plan.id, {
                        maxContextMessages: parseInt(e.target.value, 10) || 40,
                      })
                    }
                    onBlur={(e) => {
                      const maxContextMessages = parseInt(e.target.value, 10);
                      if (!Number.isNaN(maxContextMessages)) {
                        saveFieldIfChanged(plan, "maxContextMessages", maxContextMessages);
                      }
                    }}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <Input
                      type="number"
                      min={0}
                      value={plan.priceCents ?? ""}
                      placeholder="cents"
                      className="w-24"
                      onChange={(e) => {
                        const val = e.target.value === "" ? null : parseInt(e.target.value, 10);
                        patchPlanLocal(plan.id, { priceCents: Number.isNaN(val) ? null : val });
                      }}
                      onBlur={(e) => {
                        const val = e.target.value === "" ? null : parseInt(e.target.value, 10);
                        saveFieldIfChanged(
                          plan,
                          "priceCents",
                          val === null || Number.isNaN(val) ? null : val
                        );
                      }}
                    />
                    <select
                      value={plan.billingInterval ?? ""}
                      onChange={(e) => {
                        const billingInterval = e.target.value || null;
                        patchPlanLocal(plan.id, { billingInterval });
                        void updatePlan(plan.id, { billingInterval });
                      }}
                      className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                    >
                      <option value="">—</option>
                      <option value="month">month</option>
                      <option value="year">year</option>
                    </select>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant={
                      getStripeSyncStatus(plan) === "synced"
                        ? "default"
                        : getStripeSyncStatus(plan) === "pending"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {stripeSyncLabel(plan)}
                  </Badge>
                </td>
                <td className="px-4 py-3">{plan.userCount}</td>
                <td className="px-4 py-3">{plan.modelCount}</td>
                <td className="px-4 py-3">
                  <Badge variant={plan.isActive ? "default" : "secondary"}>
                    {plan.isActive ? "active" : "inactive"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    {!plan.isDefault && (
                      <Button size="sm" variant="outline" onClick={() => updatePlan(plan.id, { setDefault: true })}>
                        Set Default
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updatePlan(plan.id, { isActive: !plan.isActive })}
                      disabled={plan.isDefault}
                    >
                      {plan.isActive ? "Disable" : "Enable"}
                    </Button>
                    {!plan.isDefault && (
                      <Button size="sm" variant="destructive" onClick={() => removePlan(plan.id)}>
                        Delete
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlowCard>
    </div>
  );
}
