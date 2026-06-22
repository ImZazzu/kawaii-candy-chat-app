import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { HeroSection } from "@/components/sections/hero-section";
import { FeaturedBotsSection } from "@/components/sections/featured-bots-section";
import { HowItWorksSection } from "@/components/sections/how-it-works-section";
import { FinalCtaSection } from "@/components/sections/final-cta-section";
import { BRAND_LOGO } from "@/lib/brand";

export default async function HomePage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-background">
      <main>
        <HeroSection />
        <FeaturedBotsSection />
        <HowItWorksSection />
        <FinalCtaSection />
      </main>
      <footer className="border-t border-border/50 py-8 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} {BRAND_LOGO}. Built for character roleplay.</p>
      </footer>
    </div>
  );
}
