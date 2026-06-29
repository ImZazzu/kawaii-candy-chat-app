import Link from "next/link";
import { getAdminAnalytics } from "@kawaii/core/admin/analytics/service";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { GlowCard } from "@/components/glow-card";
import { Users, Bot, MessageSquare, CreditCard, Coins, Plug } from "lucide-react";

function formatMrr(cents: number) {
  return `$${(cents / 100).toFixed(2)}/mo est.`;
}

export default async function AdminOverviewPage() {
  const data = await getAdminAnalytics();

  return (
    <div>
      <AdminPageHeader
        title="Admin"
        titleAccent="Dashboard"
        description="Platform overview — people, content, monetization, and health."
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AdminStatCard label="Total users" value={data.people.totalUsers} subtext={`+${data.people.users7d} this week`} icon={Users} />
        <AdminStatCard label="New users (30d)" value={data.people.users30d} subtext={`${data.people.unverifiedCount} unverified`} icon={Users} />
        <AdminStatCard label="Admins" value={data.people.adminCount} icon={Users} />
        <AdminStatCard label="Characters" value={data.content.totalCharacters} subtext={`${data.content.publicCharacters} public`} icon={Bot} />
        <AdminStatCard label="Conversations" value={data.content.totalConversations} subtext={`${data.content.totalMessages} messages`} icon={MessageSquare} />
        <AdminStatCard label="Active subscriptions" value={data.monetization.activeSubscriptions} subtext={formatMrr(data.monetization.estimatedMrrCents)} icon={CreditCard} />
        <AdminStatCard label="Credits in circulation" value={data.monetization.creditsInCirculation.toLocaleString()} icon={Coins} />
        <AdminStatCard label="OpenRouter" value={data.platform.openRouterConfigured ? "Active" : "Not set"} icon={Plug} />
        <AdminStatCard label="Stripe" value={data.platform.stripeConfigured ? "Configured" : "Not set"} icon={CreditCard} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlowCard className="p-6">
          <h3 className="mb-4 font-semibold">Credit activity (7 days)</h3>
          <dl className="space-y-2 text-sm">
            {Object.entries(data.monetization.creditByType).map(([type, amount]) => (
              <div key={type} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{type}</dt>
                <dd className="font-medium">{amount > 0 ? `+${amount}` : amount}</dd>
              </div>
            ))}
            {Object.keys(data.monetization.creditByType).length === 0 ? (
              <p className="text-muted-foreground">No credit activity this week.</p>
            ) : null}
          </dl>
        </GlowCard>

        <GlowCard className="p-6">
          <h3 className="mb-4 font-semibold">Recent signups</h3>
          <ul className="space-y-3 text-sm">
            {data.recentSignups.map((user) => (
              <li key={user.id} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium">{user.name || "Unnamed"}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <Link href={`/admin/users/${user.id}`} className="shrink-0 text-xs text-violet-400 hover:underline">
                  View
                </Link>
              </li>
            ))}
          </ul>
        </GlowCard>
      </div>
    </div>
  );
}
