"use client";

import { useEffect, useState } from "react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast, toastApiError } from "@/lib/toast";

export function PlatformSettingsForm() {
  const [settings, setSettings] = useState({
    signupCreditBonus: 20,
    tipMin: 1,
    tipMax: 10000,
    defaultTemperature: 0.9,
    defaultMaxTokens: 1024,
    defaultTopP: 1,
    memoryExtractionModel: "openai/gpt-4o-mini",
    memoryEmbeddingModel: "openai/text-embedding-3-small",
    memoryRetrievalThreshold: 0.75,
    memoryRetrievalTopK: 5,
    memoryExtractionEnabled: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/platform-settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.signupCreditBonus !== undefined) setSettings(data);
        setLoading(false);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/platform-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toastApiError(new Error(data.error || "Failed to save settings"));
        return;
      }
      toast.success("Settings saved");
    } catch (err) {
      toastApiError(err, "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading settings...</p>;

  return (
    <GlowCard className="max-w-xl p-6">
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <Label>Signup credit bonus</Label>
          <Input type="number" min={0} value={settings.signupCreditBonus} onChange={(e) => setSettings({ ...settings, signupCreditBonus: parseInt(e.target.value, 10) || 0 })} className="mt-1" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Tip minimum</Label>
            <Input type="number" min={1} value={settings.tipMin} onChange={(e) => setSettings({ ...settings, tipMin: parseInt(e.target.value, 10) || 1 })} className="mt-1" />
          </div>
          <div>
            <Label>Tip maximum</Label>
            <Input type="number" min={1} value={settings.tipMax} onChange={(e) => setSettings({ ...settings, tipMax: parseInt(e.target.value, 10) || 1 })} className="mt-1" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label>Temperature</Label>
            <Input type="number" step="0.1" min={0} max={2} value={settings.defaultTemperature} onChange={(e) => setSettings({ ...settings, defaultTemperature: parseFloat(e.target.value) || 0 })} className="mt-1" />
          </div>
          <div>
            <Label>Max tokens</Label>
            <Input type="number" min={1} value={settings.defaultMaxTokens} onChange={(e) => setSettings({ ...settings, defaultMaxTokens: parseInt(e.target.value, 10) || 1 })} className="mt-1" />
          </div>
          <div>
            <Label>Top P</Label>
            <Input type="number" step="0.1" min={0} max={1} value={settings.defaultTopP} onChange={(e) => setSettings({ ...settings, defaultTopP: parseFloat(e.target.value) || 0 })} className="mt-1" />
          </div>
        </div>
        <div className="border-t border-border/50 pt-4">
          <p className="mb-3 text-sm font-medium">AI memory system</p>
          <div className="space-y-3">
            <div>
              <Label>Extraction model</Label>
              <Input
                value={settings.memoryExtractionModel}
                onChange={(e) => setSettings({ ...settings, memoryExtractionModel: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Embedding model</Label>
              <Input
                value={settings.memoryEmbeddingModel}
                onChange={(e) => setSettings({ ...settings, memoryEmbeddingModel: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Retrieval threshold</Label>
                <Input
                  type="number"
                  step="0.05"
                  min={0}
                  max={1}
                  value={settings.memoryRetrievalThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      memoryRetrievalThreshold: parseFloat(e.target.value) || 0.75,
                    })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Retrieval top K</Label>
                <Input
                  type="number"
                  min={1}
                  max={50}
                  value={settings.memoryRetrievalTopK}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      memoryRetrievalTopK: parseInt(e.target.value, 10) || 5,
                    })
                  }
                  className="mt-1"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.memoryExtractionEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, memoryExtractionEnabled: e.target.checked })
                }
              />
              Auto memory extraction enabled
            </label>
          </div>
        </div>
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save settings"}</Button>
      </form>
    </GlowCard>
  );
}
