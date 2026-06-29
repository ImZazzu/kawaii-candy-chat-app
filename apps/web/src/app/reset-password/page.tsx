import Link from "next/link";
import { XCircle } from "lucide-react";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Reset Password",
  description: "Set a new password for your Kawaii Candy account.",
  path: "/reset-password",
});

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;

  return (
    <>
      <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <div className="absolute inset-0 bg-hero-radial" />
        <div className="relative z-10">
          {token ? (
            <ResetPasswordForm token={token} />
          ) : (
            <GlowCard className="w-full max-w-md p-8 text-center">
              <XCircle className="mx-auto mb-4 h-12 w-12 text-red-400" aria-hidden />
              <h1 className="text-xl font-bold">Invalid reset link</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                This password reset link is missing or invalid.
              </p>
              <Button asChild className="mt-6">
                <Link href="/forgot-password">Request a new link</Link>
              </Button>
            </GlowCard>
          )}
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}
