"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { GlowCard } from "@/components/glow-card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { canEnableNsfw } from "@kawaii/core/user/content-preferences";

interface ContentPreferencesFormProps {
  age: number | null;
  initialNsfwEnabled: boolean;
}

export function ContentPreferencesForm({ age, initialNsfwEnabled }: ContentPreferencesFormProps) {
  const { update } = useSession();
  const [nsfwEnabled, setNsfwEnabled] = useState(initialNsfwEnabled);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const userCanEnableNsfw = canEnableNsfw(age);

  async function savePreference(enabled: boolean) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/user/content-preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nsfwEnabled: enabled }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update content preferences");

      setNsfwEnabled(data.nsfwEnabled);
      await update({ nsfwEnabled: data.nsfwEnabled });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckedChange(checked: boolean) {
    if (!userCanEnableNsfw || loading) return;

    if (checked) {
      setConfirmOpen(true);
      return;
    }

    await savePreference(false);
  }

  async function confirmEnable() {
    setConfirmOpen(false);
    await savePreference(true);
  }

  return (
    <GlowCard className="p-6">
      <h2 className="mb-4 text-lg font-semibold">Content preferences</h2>
      <div className="max-w-md space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <Label htmlFor="nsfw-toggle">NSFW content</Label>
            <p className="text-sm text-muted-foreground">
              Allow mature content in your conversations.
            </p>
          </div>
          <Switch
            id="nsfw-toggle"
            checked={nsfwEnabled}
            disabled={!userCanEnableNsfw || loading}
            onCheckedChange={handleCheckedChange}
          />
        </div>

        {!userCanEnableNsfw && (
          <p className="text-xs text-muted-foreground">
            Your profile is under 18 — unable to turn on NSFW content.
          </p>
        )}

        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
          <AlertDialogHeader className="place-items-start gap-2 px-5 pb-4 pt-5 text-left">
            <AlertDialogTitle>Enable NSFW content?</AlertDialogTitle>
            <AlertDialogDescription className="text-pretty leading-relaxed">
              You must be 18 years or older to enable mature content. By turning this on, you
              confirm that you are at least 18 and understand that conversations may include
              sexual, erotic, or otherwise provocative material.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="!-mx-0 !-mb-0 flex-col gap-2 border-t border-border/60 bg-muted/30 px-5 py-4 sm:flex-col">
            <AlertDialogAction
              className="h-9 w-full"
              onClick={confirmEnable}
              disabled={loading}
            >
              I am 18+ — enable NSFW
            </AlertDialogAction>
            <AlertDialogCancel className="h-9 w-full" disabled={loading}>
              Cancel
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </GlowCard>
  );
}
