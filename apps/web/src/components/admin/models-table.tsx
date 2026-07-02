"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GlowCard } from "@/components/glow-card";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { AdminSelect } from "@/components/admin/admin-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast, toastApiError } from "@/lib/toast";

export type AdminModelKind = "chat" | "image";

export interface AdminModel {
  id: string;
  openRouterId: string;
  name: string;
  modelKind: AdminModelKind;
  requiredTier: string;
  creditCost: number;
  contextWindowTokens: number | null;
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
  const [loading, setLoading] = useState(false);

  const chatModels = models.filter((model) => model.modelKind === "chat");
  const imageModels = models.filter((model) => model.modelKind === "image");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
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
      toast.success("Model added");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to add model");
    } finally {
      setLoading(false);
    }
  }

  async function updateModel(id: string, data: Partial<AdminModel>) {
    try {
      const res = await fetch(`/api/admin/models/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        toastApiError(new Error(errData.error || "Failed to update model"));
        return;
      }
      const updated = await res.json();
      setModels((prev) => prev.map((m) => (m.id === id ? updated : m)));
      toast.success("Model updated");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to update model");
    }
  }

  async function removeModel(id: string) {
    if (!confirm("Delete this model?")) return;
    try {
      const res = await fetch(`/api/admin/models/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        toastApiError(new Error(errData.error || "Failed to delete model"));
        return;
      }
      setModels((prev) => prev.filter((m) => m.id !== id));
      toast.success("Model deleted");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to delete model");
    }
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
          ...(model.modelKind === "chat"
            ? [
                {
                  label: "Context window",
                  value: model.contextWindowTokens
                    ? model.contextWindowTokens.toLocaleString()
                    : "Default (8k)",
                },
              ]
            : []),
          ...(model.modelKind === "image"
            ? [{ label: "Credit cost", value: model.creditCost }]
            : []),
        ]}
        actions={
          <>
            <AdminSelect
              value={model.requiredTier}
              onValueChange={(requiredTier) => updateModel(model.id, { requiredTier })}
              options={planOptions.map((plan) => ({ value: plan.slug, label: plan.name }))}
              triggerClassName="min-w-[6rem] text-xs"
            />
            {model.modelKind === "chat" ? (
              <Input
                type="number"
                min={1}
                placeholder="8k default"
                value={model.contextWindowTokens ?? ""}
                onChange={(e) =>
                  updateModel(model.id, {
                    contextWindowTokens: e.target.value
                      ? parseInt(e.target.value, 10) || null
                      : null,
                  })
                }
                className="h-8 w-28 text-xs"
                aria-label="Context window tokens"
              />
            ) : null}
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
            <AdminSelect
              id="modelKind"
              value={form.modelKind}
              onValueChange={(modelKind) =>
                setForm({
                  ...form,
                  modelKind: modelKind as AdminModelKind,
                  creditCost: modelKind === "image" ? form.creditCost : 0,
                })
              }
              options={[
                { value: "chat", label: "Chat (conversation)" },
                { value: "image", label: "Image generation (avatars)" },
              ]}
              className="mt-1"
              size="default"
            />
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
            <AdminSelect
              id="requiredTier"
              value={form.requiredTier}
              onValueChange={(requiredTier) => setForm({ ...form, requiredTier })}
              options={planOptions.map((plan) => ({ value: plan.slug, label: plan.name }))}
              className="mt-1"
              size="default"
            />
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
