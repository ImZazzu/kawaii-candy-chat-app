import Link from "next/link";
import { redirect } from "next/navigation";
import { XCircle } from "lucide-react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { verifyEmailWithToken } from "@kawaii/core/email/auth-emails";
import { buildPageMetadata } from "@/lib/seo";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";
export const metadata = buildPageMetadata({
  title: "Verify Email",
  description: "Verify your email address for Kawaii Candy.",
  path: "/verify-email",
});

interface VerifyEmailPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <GlowCard className="w-full max-w-md p-8 text-center">
          <XCircle className="mx-auto mb-4 h-12 w-12 text-red-400" aria-hidden />
          <h1 className="text-xl font-bold">Invalid verification link</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This link is missing or malformed. Request a new verification email from your account.
          </p>
          <Button asChild className="mt-6">
            <Link href={DISCOVER_HOME}>Go to Discover</Link>
          </Button>
        </GlowCard>
      </main>
    );
  }

  const result = await verifyEmailWithToken(token);

  if (result === "success") {
    redirect(`${DISCOVER_HOME}?verified=1`);
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <GlowCard className="w-full max-w-md p-8 text-center">
        <XCircle className="mx-auto mb-4 h-12 w-12 text-red-400" aria-hidden />
        <h1 className="text-xl font-bold">Verification failed</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This link is invalid or has expired. Sign in and request a new verification email.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild variant="outline">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href={DISCOVER_HOME}>Go to Discover</Link>
          </Button>
        </div>
      </GlowCard>
    </main>
  );
}
