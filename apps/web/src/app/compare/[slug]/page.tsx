import { notFound } from "next/navigation";
import { buildPageMetadata } from "@/lib/seo";
import {
  buildCompareStructuredData,
  getComparePage,
  getResolvedComparePage,
  listComparePages,
  resolveComparePage,
} from "@kawaii/core/marketing/compare";
import { getMarketingPlanContext } from "@kawaii/core/marketing/plan-benefits";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { CompareBreadcrumb } from "@/components/compare/compare-breadcrumb";
import { CompareHero } from "@/components/compare/compare-hero";
import { CompareVerdictAlert } from "@/components/compare/compare-verdict-alert";
import { CompareFeatureTable } from "@/components/compare/compare-feature-table";
import { CompareWhySwitch } from "@/components/compare/compare-why-switch";
import { ComparePricing } from "@/components/compare/compare-pricing";
import { CompareCreatorSection } from "@/components/compare/compare-creator-section";
import { CompareChoosePanel } from "@/components/compare/compare-choose-panel";
import { CompareFaq } from "@/components/compare/compare-faq";
import { CompareRelated } from "@/components/compare/compare-related";
import { CompareFinalCta } from "@/components/compare/compare-final-cta";

interface CompareSlugPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return listComparePages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: CompareSlugPageProps) {
  const { slug } = await params;
  const page = await getResolvedComparePage(slug);
  if (!page) return {};

  return buildPageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/compare/${page.slug}`,
    keywords: page.keywords,
  });
}

export default async function CompareSlugPage({ params }: CompareSlugPageProps) {
  const { slug } = await params;
  const page = await getResolvedComparePage(slug);
  if (!page) notFound();

  const ctx = await getMarketingPlanContext();
  const relatedPages = page.relatedSlugs
    .map((relatedSlug) => getComparePage(relatedSlug))
    .filter((related): related is NonNullable<typeof related> => related !== undefined)
    .map((related) => resolveComparePage(related, ctx));

  const structuredData = buildCompareStructuredData(page);

  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <CompareBreadcrumb page={page} />
      <main>
        <CompareHero page={page} />
        <CompareVerdictAlert page={page} />
        <CompareFeatureTable page={page} />
        <CompareWhySwitch page={page} />
        <ComparePricing page={page} planContext={ctx} />
        <CompareCreatorSection page={page} />
        <CompareChoosePanel page={page} />
        <CompareFaq items={page.faq} competitorName={page.competitorName} />
        <CompareRelated pages={relatedPages} />
        <CompareFinalCta planContext={ctx} />
      </main>
      <MarketingFooter />
    </div>
  );
}
