"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface UserDetailActionsProps {
  userId: string;
  credits: number;
  emailVerified: boolean;
  nsfwEnabled: boolean;
}

export function UserDetailActions({
  userId,
  credits: initialCredits,
  emailVerified,
  nsfwEnabled: initialNsfw,
}: UserDetailActionsProps) {
  const router = useRouter();
  const [credits, setCredits] = useState(String(initialCredits));
  const [nsfwEnabled, setNsfwEnabled] = useState(initialNsfw);
  const [loading, setLoading] = useState(false);

  async function patch(body: Record<string, unknown>) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
      <div>
        <Label htmlFor="admin-credits">Adjust credits</Label>
        <div className="mt-1 flex gap-2">
          <Input id="admin-credits" type="number" min={0} value={credits} onChange={(e) => setCredits(e.target.value)} className="w-28" />
          <Button disabled={loading} onClick={() => patch({ credits: parseInt(credits, 10) || 0 })}>
            Save
          </Button>
        </div>
      </div>
      <Button variant="outline" disabled={loading || emailVerified} onClick={() => patch({ forceVerifyEmail: true })}>
        Force verify email
      </Button>
      <Button variant="outline" disabled={loading} onClick={() => patch({ nsfwEnabled: !nsfwEnabled }).then(() => setNsfwEnabled(!nsfwEnabled))}>
        NSFW: {nsfwEnabled ? "On" : "Off"}
      </Button>
    </div>
  );
}
