"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GlowCard } from "@/components/glow-card";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export interface AdminModel {
  id: string;
  openRouterId: string;
  name: string;
  requiredTier: string;
  isActive: boolean;
  sortOrder: number;
}

interface PlanOption {
  slug: string;
  name: string;
}

export function ModelsTable({
  models: initialModels,
  planOptions,
}: {
  models: AdminModel[];
  planOptions: PlanOption[];
}) {
  const router = useRouter();
  const [models, setModels] = useState(initialModels);
  const [form, setForm] = useState({
    openRouterId: "",
    name: "",
    requiredTier: "free",
    sortOrder: 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add model");
      setModels((prev) => [...prev, data]);
      setForm({ openRouterId: "", name: "", requiredTier: "free", sortOrder: 0 });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  async function updateModel(id: string, data: Partial<AdminModel>) {
    const res = await fetch(`/api/admin/models/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) return;
    const updated = await res.json();
    setModels((prev) => prev.map((m) => (m.id === id ? updated : m)));
    router.refresh();
  }

  async function removeModel(id: string) {
    if (!confirm("Delete this model?")) return;
    const res = await fetch(`/api/admin/models/${id}`, { method: "DELETE" });
    if (!res.ok) return;
    setModels((prev) => prev.filter((m) => m.id !== id));
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <GlowCard className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Add OpenRouter Model</h2>
        <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="openRouterId">OpenRouter Model ID</Label>
            <Input
              id="openRouterId"
              value={form.openRouterId}
              onChange={(e) => setForm({ ...form, openRouterId: e.target.value })}
              placeholder="openai/gpt-4o-mini"
              required
            />
          </div>
          <div>
            <Label htmlFor="name">Display Name</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="GPT-4o Mini"
              required
            />
          </div>
          <div>
            <Label htmlFor="requiredTier">Required Plan</Label>
            <select
              id="requiredTier"
              value={form.requiredTier}
              onChange={(e) => setForm({ ...form, requiredTier: e.target.value })}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {planOptions.map((plan) => (
                <option key={plan.slug} value={plan.slug}>
                  {plan.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="sortOrder">Priority (higher = preferred default)</Label>
            <Input
              id="sortOrder"
              type="number"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value, 10) || 0 })}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Model"}
            </Button>
            {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
          </div>
        </form>
      </GlowCard>

      <div className="space-y-3">
        {models.length === 0 ? (
          <p className="text-sm text-muted-foreground">No models yet. Add your first OpenRouter model above.</p>
        ) : (
          models.map((model) => (
            <AdminEntityCard
              key={model.id}
              title={model.name}
              subtitle={model.openRouterId}
              badges={
                <Badge variant={model.isActive ? "default" : "secondary"}>
                  {model.isActive ? "active" : "inactive"}
                </Badge>
              }
              meta={[
                { label: "Plan", value: model.requiredTier },
                { label: "Priority", value: model.sortOrder },
              ]}
              actions={
                <>
                  <select
                    value={model.requiredTier}
                    onChange={(e) => updateModel(model.id, { requiredTier: e.target.value })}
                    className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                  >
                    {planOptions.map((plan) => (
                      <option key={plan.slug} value={plan.slug}>{plan.name}</option>
                    ))}
                  </select>
                  <Button size="sm" variant="outline" onClick={() => updateModel(model.id, { isActive: !model.isActive })}>
                    {model.isActive ? "Disable" : "Enable"}
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => removeModel(model.id)}>Delete</Button>
                </>
              }
            />
          ))
        )}
      </div>
    </div>
  );
}
