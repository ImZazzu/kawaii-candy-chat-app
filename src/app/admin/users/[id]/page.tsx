import { notFound } from "next/navigation";
import Link from "next/link";
import { getUserDetail } from "@/lib/admin/users/service";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserDetailActions } from "@/components/admin/user-detail-actions";

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUserDetail(id);
  if (!user) notFound();

  return (
    <div>
      <AdminPageHeader
        title={user.name || "User"}
        titleAccent="Details"
        description={user.email}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/users">Back to users</Link>
          </Button>
        }
      />

      <div className="space-y-6">
        <GlowCard className="p-6">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Handle</dt>
              <dd className="font-medium">{user.handle ? `@${user.handle}` : "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Role / Plan</dt>
              <dd className="flex gap-2">
                <Badge>{user.role}</Badge>
                <Badge variant="outline">{user.subscriptionTier}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Credits</dt>
              <dd className="font-medium">{user.credits}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Email verified</dt>
              <dd className="font-medium">{user.emailVerified ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">NSFW enabled</dt>
              <dd className="font-medium">{user.nsfwEnabled ? "Yes" : "No"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Age</dt>
              <dd className="font-medium">{user.age ?? "—"}</dd>
            </div>
          </dl>
          <div className="mt-6">
            <UserDetailActions
              userId={user.id}
              credits={user.credits}
              emailVerified={!!user.emailVerified}
              nsfwEnabled={user.nsfwEnabled}
            />
          </div>
        </GlowCard>

        {user.billingSubscription ? (
          <GlowCard className="p-6">
            <h3 className="mb-2 font-semibold">Stripe subscription</h3>
            <p className="text-sm text-muted-foreground">
              {user.billingSubscription.status} · {user.billingSubscription.planSlug}
              {user.billingSubscription.cancelAtPeriodEnd ? " · cancels at period end" : ""}
            </p>
          </GlowCard>
        ) : null}

        <section>
          <h3 className="mb-3 font-semibold">Recent credit transactions</h3>
          <div className="space-y-2">
            {user.creditTransactions.map((tx) => (
              <AdminEntityCard
                key={tx.id}
                title={tx.type}
                subtitle={tx.description ?? undefined}
                meta={[
                  { label: "Amount", value: tx.amount > 0 ? `+${tx.amount}` : tx.amount },
                  { label: "Date", value: new Date(tx.createdAt).toLocaleString() },
                ]}
              />
            ))}
            {user.creditTransactions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No transactions yet.</p>
            ) : null}
          </div>
        </section>

        <section>
          <h3 className="mb-3 font-semibold">Bots</h3>
          <div className="space-y-2">
            {user.bots.map((bot) => (
              <AdminEntityCard
                key={bot.id}
                title={bot.name}
                subtitle={bot.visibility}
                badges={bot.isFeatured ? <Badge>featured</Badge> : undefined}
              />
            ))}
            {user.bots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No bots created.</p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
