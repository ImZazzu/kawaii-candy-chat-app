"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GlowCard } from "@/components/glow-card";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export type AdminModelKind = "chat" | "image";

export interface AdminModel {
  id: string;
  openRouterId: string;
  name: string;
  modelKind: AdminModelKind;
  requiredTier: string;
  creditCost: number;
  isActive: boolean;
  sortOrder: number;
}

interface PlanOption {
  slug: string;
  name: string;
}

const defaultForm = {
  openRouterId: "",
  name: "",
  modelKind: "chat" as AdminModelKind,
  requiredTier: "free",
  creditCost: 0,
  sortOrder: 0,
};

function kindLabel(kind: AdminModelKind) {
  return kind === "image" ? "Image" : "Chat";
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
  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const chatModels = models.filter((model) => model.modelKind === "chat");
  const imageModels = models.filter((model) => model.modelKind === "image");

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
      setForm({ ...defaultForm, modelKind: form.modelKind });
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

  function renderModelCard(model: AdminModel) {
    return (
      <AdminEntityCard
        key={model.id}
        title={model.name}
        subtitle={model.openRouterId}
        badges={
          <>
            <Badge variant="outline">{kindLabel(model.modelKind)}</Badge>
            <Badge variant={model.isActive ? "default" : "secondary"}>
              {model.isActive ? "active" : "inactive"}
            </Badge>
          </>
        }
        meta={[
          { label: "Plan", value: model.requiredTier },
          { label: "Priority", value: model.sortOrder },
          ...(model.modelKind === "image"
            ? [{ label: "Credit cost", value: model.creditCost }]
            : []),
        ]}
        actions={
          <>
            <select
              value={model.requiredTier}
              onChange={(e) => updateModel(model.id, { requiredTier: e.target.value })}
              className="h-8 rounded-md border border-input bg-background px-2 text-xs"
            >
              {planOptions.map((plan) => (
                <option key={plan.slug} value={plan.slug}>
                  {plan.name}
                </option>
              ))}
            </select>
            {model.modelKind === "image" ? (
              <Input
                type="number"
                min={0}
                value={model.creditCost}
                onChange={(e) =>
                  updateModel(model.id, { creditCost: parseInt(e.target.value, 10) || 0 })
                }
                className="h-8 w-24 text-xs"
                aria-label="Credit cost"
              />
            ) : null}
            <Button
              size="sm"
              variant="outline"
              onClick={() => updateModel(model.id, { isActive: !model.isActive })}
            >
              {model.isActive ? "Disable" : "Enable"}
            </Button>
            <Button size="sm" variant="destructive" onClick={() => removeModel(model.id)}>
              Delete
            </Button>
          </>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <GlowCard className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Add OpenRouter Model</h2>
        <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="modelKind">Model type</Label>
            <select
              id="modelKind"
              value={form.modelKind}
              onChange={(e) =>
                setForm({
                  ...form,
                  modelKind: e.target.value as AdminModelKind,
                  creditCost: e.target.value === "image" ? form.creditCost : 0,
                })
              }
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="chat">Chat (conversation)</option>
              <option value="image">Image generation (avatars)</option>
            </select>
          </div>
          <div>
            <Label htmlFor="openRouterId">OpenRouter Model ID</Label>
            <Input
              id="openRouterId"
              value={form.openRouterId}
              onChange={(e) => setForm({ ...form, openRouterId: e.target.value })}
              placeholder={
                form.modelKind === "image"
                  ? "black-forest-labs/flux.2-pro"
                  : "openai/gpt-4o-mini"
              }
              required
            />
          </div>
          <div>
            <Label htmlFor="name">Display Name</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={form.modelKind === "image" ? "Flux 2 Pro" : "GPT-4o Mini"}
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
          {form.modelKind === "image" ? (
            <div>
              <Label htmlFor="creditCost">Credit cost per generation</Label>
              <Input
                id="creditCost"
                type="number"
                min={0}
                value={form.creditCost}
                onChange={(e) =>
                  setForm({ ...form, creditCost: parseInt(e.target.value, 10) || 0 })
                }
              />
            </div>
          ) : null}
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

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Chat models</h2>
        <p className="text-sm text-muted-foreground">
          Used in conversations. Image models never appear in the chat model picker.
        </p>
        {chatModels.length === 0 ? (
          <p className="text-sm text-muted-foreground">No chat models yet.</p>
        ) : (
          chatModels.map(renderModelCard)
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Image generation models</h2>
        <p className="text-sm text-muted-foreground">
          Used for character avatar generation during bot create/edit.
        </p>
        {imageModels.length === 0 ? (
          <p className="text-sm text-muted-foreground">No image models yet.</p>
        ) : (
          imageModels.map(renderModelCard)
        )}
      </section>
    </div>
  );
}
