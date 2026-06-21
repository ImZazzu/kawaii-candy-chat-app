"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  subscriptionTier: string;
  credits: number;
  createdAt: Date;
  _count: { bots: number; conversations: number };
}

export function UsersTable({
  users,
  planOptions,
}: {
  users: AdminUser[];
  planOptions: { slug: string; name: string }[];
}) {
  const router = useRouter();
  const [savingId, setSavingId] = useState<string | null>(null);

  async function updateUser(id: string, data: Partial<AdminUser>) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Update failed");
      router.refresh();
    } finally {
      setSavingId(null);
    }
  }

  return (
    <GlowCard className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border/50 bg-muted/30">
            <tr>
              <th className="px-4 py-3 text-left font-medium">User</th>
              <th className="px-4 py-3 text-left font-medium">Role</th>
              <th className="px-4 py-3 text-left font-medium">Plan</th>
              <th className="px-4 py-3 text-left font-medium">Credits</th>
              <th className="px-4 py-3 text-left font-medium">Bots</th>
              <th className="px-4 py-3 text-left font-medium">Chats</th>
              <th className="px-4 py-3 text-left font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-border/30 last:border-0">
                <td className="px-4 py-3">
                  <div className="font-medium">{user.name || "Unnamed"}</div>
                  <div className="text-xs text-muted-foreground">{user.email}</div>
                </td>
                <td className="px-4 py-3">
                  <select
                    defaultValue={user.role}
                    onChange={(e) => updateUser(user.id, { role: e.target.value })}
                    disabled={savingId === user.id}
                    className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    defaultValue={user.subscriptionTier}
                    onChange={(e) => updateUser(user.id, { subscriptionTier: e.target.value })}
                    disabled={savingId === user.id}
                    className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                  >
                    {planOptions.map((plan) => (
                      <option key={plan.slug} value={plan.slug}>
                        {plan.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const input = form.elements.namedItem("credits") as HTMLInputElement;
                      updateUser(user.id, { credits: parseInt(input.value, 10) });
                    }}
                    className="flex items-center gap-2"
                  >
                    <Input
                      name="credits"
                      type="number"
                      defaultValue={user.credits}
                      min={0}
                      className="w-24"
                      disabled={savingId === user.id}
                    />
                    <Button type="submit" size="sm" disabled={savingId === user.id}>
                      Save
                    </Button>
                  </form>
                </td>
                <td className="px-4 py-3">{user._count.bots}</td>
                <td className="px-4 py-3">{user._count.conversations}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlowCard>
  );
}
