import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUser } from "@kawaii/core/user/service";
import { getBillingOverview } from "@kawaii/core/billing/service";
import { ProfileForm } from "@/components/settings/profile-form";
import { ContentPreferencesForm } from "@/components/settings/content-preferences-form";
import { PasswordForm } from "@/components/settings/password-form";
import { SubscriptionSummary } from "@/components/settings/subscription-summary";
import { GradientText } from "@/components/gradient-text";

export default async function SettingsProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const [user, billing] = await Promise.all([
    getUser(session.user.id),
    getBillingOverview(session.user.id),
  ]);

  if (!user) {
    redirect("/login");
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          <GradientText as="span">Profile</GradientText>
        </h1>
        <p className="mt-2 text-muted-foreground">
          Update your display name and password. Member since{" "}
          {new Date(user.createdAt).toLocaleDateString()}.
        </p>
      </div>
      <div className="space-y-6">
        <SubscriptionSummary
          planName={billing.currentPlan.name}
          planSlug={billing.currentPlan.slug}
          canUpgrade={billing.canUpgrade}
        />
        <ProfileForm initialName={user.name} email={user.email} />
        <ContentPreferencesForm age={user.age} initialNsfwEnabled={user.nsfwEnabled} />
        <PasswordForm />
      </div>
    </div>
  );
}
