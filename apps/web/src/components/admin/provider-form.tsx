"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface ProviderConfigSummary {
  provider: string;
  displayName: string;
  baseUrl: string;
  isActive: boolean;
  hasApiKey: boolean;
  updatedAt: string;
}

type ActionStatus = "idle" | "loading" | "success" | "error";

function formatUpdatedAt(iso: string): string {
  return new Date(iso).toLocaleString();
}

export function ProviderForm() {
  const [providers, setProviders] = useState<ProviderConfigSummary[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<ActionStatus>("idle");
  const [message, setMessage] = useState("");
  const [actionProvider, setActionProvider] = useState<string | null>(null);

  const loadProviders = useCallback(async () => {
    const res = await fetch("/api/admin/provider-config");
    const data = (await res.json()) as { providers?: ProviderConfigSummary[]; error?: string };
    if (!res.ok) {
      throw new Error(data.error || "Failed to load provider configuration");
    }
    setProviders(data.providers ?? []);
  }, []);

  useEffect(() => {
    loadProviders()
      .catch((err) => {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Failed to load providers");
      })
      .finally(() => setLoadingProviders(false));
  }, [loadProviders]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    setActionProvider("openrouter");

    try {
      const res = await fetch("/api/admin/provider-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey }),
      });
      const data = (await res.json()) as {
        providers?: ProviderConfigSummary[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setProviders(data.providers ?? []);
      setStatus("success");
      setMessage("OpenRouter API key saved and encrypted.");
      setApiKey("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setActionProvider(null);
    }
  }

  async function handleTest(provider: string) {
    setStatus("loading");
    setMessage("");
    setActionProvider(provider);

    try {
      const res = await fetch("/api/admin/provider-config/test", { method: "POST" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Test failed");
      setStatus("success");
      setMessage(`${provider === "openrouter" ? "OpenRouter" : provider} API key is working.`);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setActionProvider(null);
    }
  }

  async function handleDelete(provider: ProviderConfigSummary) {
    if (
      !confirm(
        `Delete ${provider.displayName} configuration? Chat will stop working unless OPENROUTER_API_KEY is set in the environment.`
      )
    ) {
      return;
    }

    setStatus("loading");
    setMessage("");
    setActionProvider(provider.provider);

    try {
      const res = await fetch(
        `/api/admin/provider-config?provider=${encodeURIComponent(provider.provider)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as {
        providers?: ProviderConfigSummary[];
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Failed to delete provider");
      setProviders(data.providers ?? []);
      setStatus("success");
      setMessage(`${provider.displayName} configuration removed.`);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setActionProvider(null);
    }
  }

  const isBusy = status === "loading";

  return (
    <div className="max-w-2xl space-y-6">
      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Configured providers
        </h2>
        {loadingProviders ? (
          <p className="text-sm text-muted-foreground">Loading provider configuration...</p>
        ) : providers.length === 0 ? (
          <GlowCard className="p-4">
            <p className="text-sm text-muted-foreground">
              No provider saved yet. Add your OpenRouter API key below to enable AI chat.
            </p>
          </GlowCard>
        ) : (
          providers.map((provider) => (
            <AdminEntityCard
              key={provider.provider}
              title={provider.displayName}
              subtitle={provider.baseUrl}
              badges={
                <>
                  <Badge variant={provider.isActive ? "default" : "secondary"}>
                    {provider.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <Badge variant={provider.hasApiKey ? "outline" : "secondary"}>
                    {provider.hasApiKey ? "API key saved" : "No API key"}
                  </Badge>
                </>
              }
              meta={[
                { label: "Provider ID", value: provider.provider },
                { label: "Last updated", value: formatUpdatedAt(provider.updatedAt) },
              ]}
              actions={
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleTest(provider.provider)}
                    disabled={isBusy || !provider.hasApiKey}
                  >
                    {actionProvider === provider.provider && isBusy ? "Testing..." : "Test"}
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(provider)}
                    disabled={isBusy}
                  >
                    {actionProvider === provider.provider && isBusy ? "Deleting..." : "Delete"}
                  </Button>
                </>
              }
            />
          ))
        )}
      </div>

      <GlowCard className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">
              {providers.some((p) => p.provider === "openrouter")
                ? "Update OpenRouter key"
                : "Add OpenRouter provider"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Keys are encrypted at rest. Saving replaces the existing OpenRouter configuration.
            </p>
          </div>
          <div>
            <Label htmlFor="apiKey">OpenRouter API Key</Label>
            <Input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-or-v1-..."
              className="mt-1"
              autoComplete="off"
            />
          </div>
          <Button type="submit" disabled={isBusy || !apiKey}>
            {actionProvider === "openrouter" && isBusy ? "Saving..." : "Save Key"}
          </Button>
          {message ? (
            <p
              className={`text-sm ${
                status === "success"
                  ? "text-green-400"
                  : status === "error"
                    ? "text-red-400"
                    : "text-muted-foreground"
              }`}
            >
              {message}
            </p>
          ) : null}
        </form>
      </GlowCard>
    </div>
  );
}
