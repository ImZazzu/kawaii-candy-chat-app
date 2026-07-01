"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Mail, X } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";

export function VerifyEmailBanner() {
  const { data: session } = useSession();
  const [dismissed, setDismissed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const isEmailVerified = session?.user?.isEmailVerified;
  if (!session?.user || isEmailVerified || dismissed) return null;

  async function handleResend() {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/resend-verification", { method: "POST" });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setMessage(data.error ?? "Could not send verification email");
        return;
      }
      setMessage(data.message ?? "Verification email sent");
    } catch {
      setMessage("Could not send verification email");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border-b border-violet-500/20 bg-violet-950/40">
      <div className="container mx-auto flex max-w-6xl items-start justify-between gap-4 px-4 py-3">
        <GlowCard className="flex flex-1 items-start gap-3 border-violet-500/30 bg-violet-600/10 p-3">
          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-violet-100">
              Please verify your email address to secure your account.
            </p>
            {message ? <p className="mt-1 text-xs text-violet-300">{message}</p> : null}
            <Button
              type="button"
              variant="link"
              className="mt-1 h-auto p-0 text-xs text-violet-400 hover:text-violet-300"
              onClick={handleResend}
              disabled={loading}
            >
              {loading ? "Sending..." : "Resend verification email"}
            </Button>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 shrink-0 text-violet-400 hover:text-violet-300"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </Button>
        </GlowCard>
      </div>
    </div>
  );
}
