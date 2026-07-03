import Link from "next/link";
import { Suspense } from "react";
import { LoginAuthToasts } from "@/components/auth/login-auth-toasts";
import { LoginForm } from "@/components/auth/login-form";
import { GradientText } from "@/components/gradient-text";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { BRAND_LOGO } from "@kawaii/core/config/brand";

export default function LoginPage() {
  return (
    <>
      <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <div className="absolute inset-0 bg-hero-radial" />

        <div className="relative z-10 w-full max-w-5xl gap-12 lg:grid lg:grid-cols-2 lg:items-center">
          <div className="hidden lg:block">
            <h1 className="text-5xl font-extrabold tracking-tight">
              Welcome back to <GradientText as="span">{BRAND_LOGO}</GradientText>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Reconnect with your favorite characters and continue the stories you started.
            </p>
          </div>

          <div className="flex flex-col items-center">
            <Suspense fallback={null}>
              <LoginAuthToasts />
              <LoginForm />
            </Suspense>
            <p className="mt-6 text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="font-medium text-violet-400 hover:text-violet-300">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}
