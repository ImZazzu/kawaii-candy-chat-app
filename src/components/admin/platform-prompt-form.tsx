"use client";

import { useEffect, useState } from "react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function PlatformPromptForm() {
  const [corePrompt, setCorePrompt] = useState("");
  const [sfwGuardrailPrompt, setSfwGuardrailPrompt] = useState("");
  const [isDefault, setIsDefault] = useState(true);
  const [isSfwDefault, setIsSfwDefault] = useState(true);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/platform-prompt");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load");
        setCorePrompt(data.corePrompt);
        setSfwGuardrailPrompt(data.sfwGuardrailPrompt);
        setIsDefault(data.isDefault);
        setIsSfwDefault(data.isSfwDefault);
      } catch (err) {
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Failed to load prompt");
      }
    }
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/admin/platform-prompt", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ corePrompt, sfwGuardrailPrompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setCorePrompt(data.corePrompt);
      setSfwGuardrailPrompt(data.sfwGuardrailPrompt);
      setIsDefault(false);
      setIsSfwDefault(false);
      setStatus("success");
      setMessage("Platform prompts saved.");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Unknown error");
    }
  }

  return (
    <GlowCard className="max-w-3xl p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Label htmlFor="corePrompt">Platform Core Prompt</Label>
          <p className="mb-2 text-sm text-muted-foreground">
            This wraps every bot conversation. It is prepended before creator prompts and should
            cover safety, refusal style, and jailbreak resistance. Changes apply on the next chat
            message.
          </p>
          {isDefault && (
            <p className="mb-2 text-sm text-amber-400">
              Using the built-in default. Save to persist a custom prompt.
            </p>
          )}
          <Textarea
            id="corePrompt"
            value={corePrompt}
            onChange={(e) => setCorePrompt(e.target.value)}
            rows={12}
            maxLength={8000}
            required
            className="font-mono text-sm"
          />
        </div>

        <div>
          <Label htmlFor="sfwGuardrailPrompt">SFW Guardrail Prompt</Label>
          <p className="mb-2 text-sm text-muted-foreground">
            Injected for users who have NSFW content turned off. Use this to steer the AI away from
            sexual, erotic, or provocative content while staying in character.
          </p>
          {isSfwDefault && (
            <p className="mb-2 text-sm text-amber-400">
              Using the built-in SFW default. Save to persist a custom guardrail.
            </p>
          )}
          <Textarea
            id="sfwGuardrailPrompt"
            value={sfwGuardrailPrompt}
            onChange={(e) => setSfwGuardrailPrompt(e.target.value)}
            rows={10}
            maxLength={8000}
            required
            className="font-mono text-sm"
          />
        </div>

        {message && (
          <p className={status === "error" ? "text-sm text-red-500" : "text-sm text-green-500"}>
            {message}
          </p>
        )}

        <Button type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Saving..." : "Save Prompts"}
        </Button>
      </form>
    </GlowCard>
  );
}
