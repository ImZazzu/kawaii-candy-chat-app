"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast, toastApiError } from "@/lib/toast";

interface ProfileFormProps {
  initialName: string | null;
  email: string;
}

export function ProfileForm({ initialName, email }: ProfileFormProps) {
  const { update } = useSession();
  const [name, setName] = useState(initialName ?? "");
  const [savedName, setSavedName] = useState(initialName ?? "");
  const [loading, setLoading] = useState(false);
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update profile");
      setSavedName(data.name);
      setName(data.name);
      await update({ name: data.name });
      toast.success("Profile updated");
    } catch (err) {
      toastApiError(err, "Update failed");
    } finally {
      setLoading(false);
    }
  }

  const dirty = name.trim() !== savedName;

  return (
    <GlowCard className="p-6">
      <h2 className="mb-4 text-lg font-semibold">Account</h2>
      <form onSubmit={handleSubmit} className="max-w-md space-y-4">
        <div>
          <Label htmlFor="displayName">Display name</Label>
          <Input
            id="displayName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Must be unique. Shown in chat and across the site.
          </p>
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={email} disabled className="opacity-70" />
          <p className="mt-1 text-xs text-muted-foreground">Email cannot be changed.</p>
        </div>
        <Button type="submit" disabled={loading || !dirty || !name.trim()}>
          {loading ? "Saving..." : "Save changes"}
        </Button>
      </form>
    </GlowCard>
  );
}
