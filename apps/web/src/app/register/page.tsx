import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { RegisterPageBackground } from "@/components/auth/register/register-page-background";
import { RegisterMobileHero } from "@/components/auth/register/register-mobile-hero";
import { RegisterValuePanel } from "@/components/auth/register/register-value-panel";
import { RegisterFormWizard } from "@/components/auth/register/register-form-wizard";
import { MarketingFooter } from "@/components/marketing/marketing-footer";

export const metadata = buildPageMetadata({
  title: "Sign Up Free — Kawaii Candy",
  description:
    "Create AI characters, chat instantly, and join the creator community on Kawaii Candy. Free to start, no credit card required.",
  path: "/register",
});

export default function RegisterPage() {
  return (
    <>
      <main className="relative min-h-[calc(100vh-4rem)] px-4 py-8 lg:py-12">
        <RegisterPageBackground />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <RegisterValuePanel />

          <div className="flex flex-col items-center lg:sticky lg:top-24">
            <RegisterMobileHero />
            <RegisterFormWizard />
            <p className="mt-6 text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-violet-400 hover:text-violet-300">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}
