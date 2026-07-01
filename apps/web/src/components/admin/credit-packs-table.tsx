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
import { isValidStripePriceId } from "@kawaii/core/billing/stripe-price-id";
import { toast, toastApiError } from "@/lib/toast";

export interface AdminCreditPack {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  credits: number;
  priceCents: number;
  stripeProductId: string | null;
  stripePriceId: string | null;
  isActive: boolean;
  sortOrder: number;
}

function stripeSyncLabel(pack: AdminCreditPack): string {
  if (isValidStripePriceId(pack.stripePriceId)) return "Stripe synced";
  return "Sync pending";
}

export function CreditPacksTable({ packs: initialPacks }: { packs: AdminCreditPack[] }) {
  const router = useRouter();
  const [packs, setPacks] = useState(initialPacks);
  const [savedPacks, setSavedPacks] = useState(initialPacks);
  const [form, setForm] = useState({
    slug: "",
    name: "",
    description: "",
    credits: 100,
    priceCents: 499,
    sortOrder: 0,
  });
  const [loading, setLoading] = useState(false);
  const [editingPack, setEditingPack] = useState<AdminCreditPack | null>(null);

  useEffect(() => {
    setPacks(initialPacks);
    setSavedPacks(initialPacks);
  }, [initialPacks]);

  function patchPackLocal(id: string, data: Partial<AdminCreditPack>) {
    setPacks((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)));
    if (editingPack?.id === id) setEditingPack((p) => (p ? { ...p, ...data } : p));
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/credit-packs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          description: form.description || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add pack");
      setPacks((prev) => [...prev, data]);
      setSavedPacks((prev) => [...prev, data]);
      setForm({ slug: "", name: "", description: "", credits: 100, priceCents: 499, sortOrder: 0 });
      toast.success("Credit pack added");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to add pack");
    } finally {
      setLoading(false);
    }
  }

  async function updatePack(id: string, data: Record<string, unknown>, successMessage = "Credit pack updated") {
    const res = await fetch(`/api/admin/credit-packs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const updated = await res.json();
    if (!res.ok) {
      toastApiError(new Error(updated.error || "Update failed"));
      return false;
    }
    setPacks((prev) => prev.map((p) => (p.id === id ? { ...p, ...updated } : p)));
    setSavedPacks((prev) => prev.map((p) => (p.id === id ? { ...p, ...updated } : p)));
    toast.success(successMessage);
    router.refresh();
    return true;
  }

  async function saveFieldIfChanged(
    pack: AdminCreditPack,
    field: keyof AdminCreditPack,
    value: string | number | null
  ) {
    const saved = savedPacks.find((p) => p.id === pack.id);
    if (!saved || saved[field] === value) return;
    const ok = await updatePack(pack.id, { [field]: value });
    if (!ok) patchPackLocal(pack.id, { [field]: saved[field] as never });
  }

  async function removePack(id: string) {
    if (!confirm("Delete this credit pack?")) return;
    try {
      const res = await fetch(`/api/admin/credit-packs/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toastApiError(new Error(data.error || "Delete failed"));
        return;
      }
      setPacks((prev) => prev.filter((p) => p.id !== id));
      setSavedPacks((prev) => prev.filter((p) => p.id !== id));
      toast.success("Credit pack deleted");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Delete failed");
    }
  }

  async function saveEditingPack() {
    if (!editingPack) return;
    const saved = savedPacks.find((p) => p.id === editingPack.id);
    if (!saved) return;
    const patch: Record<string, unknown> = {};
    (["name", "description", "credits", "priceCents", "sortOrder"] as const).forEach((field) => {
      if (editingPack[field] !== saved[field]) patch[field] = editingPack[field];
    });
    if (Object.keys(patch).length === 0) {
      setEditingPack(null);
      return;
    }
    const ok = await updatePack(editingPack.id, patch);
    if (ok) setEditingPack(null);
  }

  return (
    <div className="space-y-6">
      <GlowCard className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Add Credit Top-Up Pack</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          One-time credit packs appear on the billing page under Top Up. Stripe products and prices
          are created automatically.
        </p>
        <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="pack-slug">Slug</Label>
            <Input
              id="pack-slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
              placeholder="starter-100"
              required
            />
          </div>
          <div>
            <Label htmlFor="pack-name">Display Name</Label>
            <Input
              id="pack-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="100 Credits"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="pack-description">Description</Label>
            <Input
              id="pack-description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="A small boost for tipping creators"
            />
          </div>
          <div>
            <Label htmlFor="pack-credits">Credits</Label>
            <Input
              id="pack-credits"
              type="number"
              min={1}
              value={form.credits}
              onChange={(e) => setForm({ ...form, credits: parseInt(e.target.value, 10) || 1 })}
            />
          </div>
          <div>
            <Label htmlFor="pack-price">Price (cents)</Label>
            <Input
              id="pack-price"
              type="number"
              min={1}
              value={form.priceCents}
              onChange={(e) => setForm({ ...form, priceCents: parseInt(e.target.value, 10) || 1 })}
            />
          </div>
          <div>
            <Label htmlFor="pack-sort">Sort Order</Label>
            <Input
              id="pack-sort"
              type="number"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value, 10) || 0 })}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Pack"}
            </Button>
          </div>
        </form>
      </GlowCard>

      <div className="space-y-3">
        {packs.map((pack) => (
          <AdminEntityCard
            key={pack.id}
            title={pack.name}
            subtitle={pack.slug}
            badges={
              <>
                <Badge variant={pack.isActive ? "default" : "secondary"}>{pack.isActive ? "active" : "inactive"}</Badge>
                <Badge variant={isValidStripePriceId(pack.stripePriceId) ? "default" : "secondary"}>{stripeSyncLabel(pack)}</Badge>
              </>
            }
            meta={[
              { label: "Credits", value: pack.credits },
              { label: "Price", value: `$${(pack.priceCents / 100).toFixed(2)}` },
            ]}
            actions={
              <>
                <Button size="sm" variant="outline" onClick={() => setEditingPack({ ...pack })}>Edit</Button>
                <Button size="sm" variant="outline" onClick={() => updatePack(pack.id, { isActive: !pack.isActive }, pack.isActive ? "Credit pack disabled" : "Credit pack enabled")}>
                  {pack.isActive ? "Disable" : "Enable"}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => removePack(pack.id)}>Delete</Button>
              </>
            }
          />
        ))}
      </div>

      <AdminEditSheet open={editingPack !== null} onOpenChange={(o) => !o && setEditingPack(null)} title="Edit credit pack">
        {editingPack ? (
          <div className="space-y-4">
            <div><Label>Name</Label><Input value={editingPack.name} onChange={(e) => patchPackLocal(editingPack.id, { name: e.target.value })} className="mt-1" /></div>
            <div><Label>Description</Label><Input value={editingPack.description ?? ""} onChange={(e) => patchPackLocal(editingPack.id, { description: e.target.value || null })} className="mt-1" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Credits</Label><Input type="number" min={1} value={editingPack.credits} onChange={(e) => patchPackLocal(editingPack.id, { credits: parseInt(e.target.value, 10) || 1 })} className="mt-1" /></div>
              <div><Label>Price (cents)</Label><Input type="number" min={1} value={editingPack.priceCents} onChange={(e) => patchPackLocal(editingPack.id, { priceCents: parseInt(e.target.value, 10) || 1 })} className="mt-1" /></div>
            </div>
            <Button onClick={saveEditingPack}>Save changes</Button>
          </div>
        ) : null}
      </AdminEditSheet>
    </div>
  );
}
