import { notFound } from "next/navigation";
import Link from "next/link";
import { getUserDetail } from "@kawaii/core/admin/users/service";
import { listActivePlans } from "@kawaii/core/subscriptions/plans";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminEntityCard } from "@/components/admin/admin-entity-card";
import { GlowCard } from "@/components/glow-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserDetailActions } from "@/components/admin/user-detail-actions";
import { UserMembershipEditor } from "@/components/admin/user-membership-editor";
import { isAdminManagedSubscription } from "@kawaii/core/admin/users/membership-constants";

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [user, plans] = await Promise.all([getUserDetail(id), listActivePlans()]);
  if (!user) notFound();

  const planOptions = plans.map((p) => ({ slug: p.slug, name: p.name, level: p.level }));
  const billing = user.billingSubscription;
  const billingSource = billing
    ? isAdminManagedSubscription(billing.stripeSubscriptionId)
      ? "admin"
      : "stripe"
    : null;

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
          <div className="mt-6 space-y-6">
            <UserMembershipEditor
              userId={user.id}
              subscriptionTier={user.subscriptionTier}
              planOptions={planOptions}
            />
            <UserDetailActions
              userId={user.id}
              credits={user.credits}
              emailVerified={!!user.emailVerified}
              nsfwEnabled={user.nsfwEnabled}
            />
          </div>
        </GlowCard>

        {billing ? (
          <GlowCard className="p-6">
            <h3 className="mb-2 font-semibold">Membership</h3>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Source</dt>
                <dd className="font-medium capitalize">{billingSource}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Status</dt>
                <dd className="font-medium">{billing.status}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Plan</dt>
                <dd className="font-medium">{billing.planSlug}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {billing.cancelAtPeriodEnd ? "Access until" : "Period end"}
                </dt>
                <dd className="font-medium">
                  {billing.currentPeriodEnd
                    ? new Date(billing.currentPeriodEnd).toLocaleString()
                    : "—"}
                </dd>
              </div>
            </dl>
            {billing.cancelAtPeriodEnd ? (
              <p className="mt-3 text-xs text-muted-foreground">Scheduled to cancel at period end</p>
            ) : null}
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
          <h3 className="mb-3 font-semibold">Characters</h3>
          <div className="space-y-2">
            {user.characters.map((character) => (
              <AdminEntityCard
                key={character.id}
                title={character.name}
                subtitle={character.visibility}
                badges={character.isFeatured ? <Badge>featured</Badge> : undefined}
              />
            ))}
            {user.characters.length === 0 ? (
              <p className="text-sm text-muted-foreground">No characters created.</p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
