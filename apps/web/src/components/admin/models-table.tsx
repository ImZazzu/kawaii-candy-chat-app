"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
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
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncingModelId, setSyncingModelId] = useState<string | null>(null);

  const chatModels = models.filter((model) => model.modelKind === "chat");
  const imageModels = models.filter((model) => model.modelKind === "image");

  async function syncAllContextWindows() {
    setSyncingAll(true);
    try {
      const res = await fetch("/api/admin/models/sync-context-windows", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to sync context windows");

      const modelsRes = await fetch("/api/admin/models");
      const modelsData = await modelsRes.json();
      if (modelsRes.ok && Array.isArray(modelsData)) {
        setModels(modelsData);
      }

      toast.success(
        `Synced ${data.updated} model${data.updated === 1 ? "" : "s"} from OpenRouter` +
          (data.skipped ? ` (${data.skipped} unchanged or missing)` : "")
      );
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to sync context windows");
    } finally {
      setSyncingAll(false);
    }
  }

  async function syncModelContextWindow(id: string) {
    setSyncingModelId(id);
    try {
      const res = await fetch(`/api/admin/models/${id}/sync-context-window`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to sync context window");
      setModels((prev) => prev.map((m) => (m.id === id ? data : m)));
      toast.success("Context window updated from OpenRouter");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to sync context window");
    } finally {
      setSyncingModelId(null);
    }
  }

  function formatContextWindow(tokens: number | null) {
    if (!tokens) return "Pending sync";
    return `${tokens.toLocaleString()} (OpenRouter)`;
  }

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
      toast.success(
        data.contextWindowTokens
          ? `Model added (${data.contextWindowTokens.toLocaleString()} token context from OpenRouter)`
          : "Model added (context window will sync from OpenRouter on first chat)"
      );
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
                  value: formatContextWindow(model.contextWindowTokens),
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
              <Button
                size="sm"
                variant="outline"
                onClick={() => syncModelContextWindow(model.id)}
                disabled={syncingModelId === model.id}
                aria-label="Sync context window from OpenRouter"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncingModelId === model.id ? "animate-spin" : ""}`} />
              </Button>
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
                  : "x-ai/grok-4.3"
              }
              required
            />
            {form.modelKind === "chat" ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Context window is pulled from OpenRouter automatically when you add the model.
              </p>
            ) : null}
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Chat models</h2>
          {chatModels.length > 0 ? (
            <Button
              size="sm"
              variant="outline"
              onClick={syncAllContextWindows}
              disabled={syncingAll}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${syncingAll ? "animate-spin" : ""}`} />
              {syncingAll ? "Syncing..." : "Sync all context windows"}
            </Button>
          ) : null}
        </div>
        <p className="text-sm text-muted-foreground">
          Used in conversations. Context window is fetched automatically from OpenRouter when you
          add a model or on first chat use.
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
