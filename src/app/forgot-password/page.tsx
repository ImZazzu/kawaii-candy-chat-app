import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Forgot Password",
  description: "Reset your Kawaii Candy account password.",
  path: "/forgot-password",
});

export default function ForgotPasswordPage() {
  return (
    <>
      <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <div className="absolute inset-0 bg-hero-radial" />
        <div className="relative z-10">
          <ForgotPasswordForm />
        </div>
      </main>
      <MarketingFooter />
    </>
  );
}
