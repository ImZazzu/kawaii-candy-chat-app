import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { HeroSection } from "@/components/sections/hero-section";
import { SocialProofSection } from "@/components/sections/social-proof-section";
import { FeaturesSection } from "@/components/sections/features-section";
import { CreatorProgramSection } from "@/components/sections/creator-program-section";
import { ChatPreviewSection } from "@/components/sections/chat-preview-section";
import { FeaturedCharactersSection } from "@/components/sections/featured-characters-section";
import { HowItWorksSection } from "@/components/sections/how-it-works-section";
import { UseCasesSection } from "@/components/sections/use-cases-section";
import { PricingTeaserSection } from "@/components/sections/pricing-teaser-section";
import { FaqSection } from "@/components/sections/faq-section";
import { FinalCtaSection } from "@/components/sections/final-cta-section";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { buildHomeStructuredData } from "@kawaii/core/marketing/structured-data";
import { homeMetadata } from "@/lib/seo";

export const metadata = homeMetadata;

export default async function HomePage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/discover");
  }

  const structuredData = buildHomeStructuredData();

  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <main>
        <HeroSection />
        <SocialProofSection />
        <FeaturesSection />
        <CreatorProgramSection />
        <ChatPreviewSection />
        <FeaturedCharactersSection />
        <HowItWorksSection />
        <UseCasesSection />
        <PricingTeaserSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <MarketingFooter />
    </div>
  );
}
