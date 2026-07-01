"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminSelect } from "@/components/admin/admin-select";
import { DEFAULT_ADMIN_MEMBERSHIP_DAYS } from "@kawaii/core/admin/users/membership-constants";
import { toast, toastApiError } from "@/lib/toast";

interface PlanOption {
  slug: string;
  name: string;
  level: number;
}

interface UserMembershipEditorProps {
  userId: string;
  subscriptionTier: string;
  planOptions: PlanOption[];
}

export function UserMembershipEditor({
  userId,
  subscriptionTier: initialTier,
  planOptions,
}: UserMembershipEditorProps) {
  const router = useRouter();
  const [planSlug, setPlanSlug] = useState(initialTier);
  const [membershipDays, setMembershipDays] = useState(String(DEFAULT_ADMIN_MEMBERSHIP_DAYS));
  const [loading, setLoading] = useState(false);

  const selectedPlan = planOptions.find((p) => p.slug === planSlug);
  const isPaidPlan = (selectedPlan?.level ?? 0) > 0;

  async function saveMembership() {
    setLoading(true);
    try {
      const body: Record<string, unknown> = { subscriptionTier: planSlug };
      if (isPaidPlan) {
        body.membershipDays = parseInt(membershipDays, 10) || DEFAULT_ADMIN_MEMBERSHIP_DAYS;
      }
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toastApiError(new Error(data.error || "Failed to update membership"));
        return;
      }
      toast.success("Membership updated");
      router.refresh();
    } catch (err) {
      toastApiError(err, "Failed to update membership");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <div>
        <Label htmlFor="admin-plan">Plan</Label>
        <AdminSelect
          id="admin-plan"
          value={planSlug}
          disabled={loading}
          onValueChange={setPlanSlug}
          options={planOptions.map((p) => ({ value: p.slug, label: p.name }))}
          className="mt-1 min-w-[10rem]"
          size="default"
        />
      </div>
      {isPaidPlan ? (
        <div>
          <Label htmlFor="admin-membership-days">Membership days</Label>
          <Input
            id="admin-membership-days"
            type="number"
            min={1}
            max={3650}
            value={membershipDays}
            disabled={loading}
            onChange={(e) => setMembershipDays(e.target.value)}
            className="mt-1 w-28"
          />
        </div>
      ) : null}
      <Button disabled={loading} onClick={saveMembership}>
        Save membership
      </Button>
      <p className="w-full text-xs text-muted-foreground">
        Admin grants set access until the expiry date. They do not charge Stripe or auto-renew — the
        user sees &quot;access until&quot; in billing, not a renewal charge.
      </p>
    </div>
  );
}
