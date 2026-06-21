"use client";

import { useState } from "react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProviderForm() {
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/admin/provider-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey }),
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setStatus("success");
      setMessage("OpenRouter API key saved and encrypted.");
      setApiKey("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Unknown error");
    }
  }

  async function handleTest() {
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/admin/provider-config/test", { method: "POST" });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (!res.ok) throw new Error(data.error || "Test failed");
      setStatus("success");
      setMessage("OpenRouter API key is working.");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Unknown error");
    }
  }

  return (
    <GlowCard className="max-w-xl p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="apiKey">OpenRouter API Key</Label>
          <Input
            id="apiKey"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-or-v1-..."
            className="mt-1"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={status === "loading" || !apiKey}>
            Save Key
          </Button>
          <Button type="button" variant="outline" onClick={handleTest} disabled={status === "loading"}>
            Test Connection
          </Button>
        </div>
        {message && (
          <p
            className={`text-sm ${
              status === "success" ? "text-green-400" : status === "error" ? "text-red-400" : "text-muted-foreground"
            }`}
          >
            {message}
          </p>
        )}
      </form>
    </GlowCard>
  );
}
