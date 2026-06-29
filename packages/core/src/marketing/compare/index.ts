import { getMarketingPlanContext } from "../plan-benefits";
import { resolveComparePage } from "./resolve";
import { BRAND_NAME } from "../../config/brand";
import { getAppUrl } from "../../config/app-url";
import type { ComparePage } from "./types";
import { characterAi } from "./character-ai";
import { candyAi } from "./candy-ai";
import { janitorAi } from "./janitor-ai";
import { spicychat } from "./spicychat";
import { crushonAi } from "./crushon-ai";
import { chubAi } from "./chub-ai";
import { replika } from "./replika";
import { polybuzz } from "./polybuzz";

export const COMPARE_PAGES: ComparePage[] = [
  characterAi,
  candyAi,
  janitorAi,
  spicychat,
  crushonAi,
  chubAi,
  replika,
  polybuzz,
];

const bySlug = new Map(COMPARE_PAGES.map((p) => [p.slug, p]));

export function getComparePage(slug: string): ComparePage | undefined {
  return bySlug.get(slug);
}

export async function getResolvedComparePage(slug: string): Promise<ComparePage | undefined> {
  const page = getComparePage(slug);
  if (!page) return undefined;
  const ctx = await getMarketingPlanContext();
  return resolveComparePage(page, ctx);
}

export async function listResolvedComparePages(): Promise<ComparePage[]> {
  const ctx = await getMarketingPlanContext();
  return COMPARE_PAGES.map((page) => resolveComparePage(page, ctx));
}

export function listComparePages(): ComparePage[] {
  return COMPARE_PAGES;
}

export function getFooterCompareLinks(): { href: string; label: string }[] {
  const featured = ["character-ai", "candy-ai", "janitor-ai", "spicychat"] as const;
  const links = [{ href: "/compare", label: "All comparisons" }];
  for (const slug of featured) {
    const page = bySlug.get(slug);
    if (page) {
      links.push({ href: `/compare/${slug}`, label: `vs ${page.competitorName}` });
    }
  }
  return links;
}

export function buildCompareStructuredData(page: ComparePage) {
  const base = getAppUrl();
  const url = `${base}/compare/${page.slug}`;

  const webPage = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: page.metaTitle,
    description: page.metaDescription,
    isPartOf: { "@id": `${base}/#website` },
    about: {
      "@type": "SoftwareApplication",
      name: BRAND_NAME,
      applicationCategory: "EntertainmentApplication",
    },
  };

  const faqPage = {
    "@type": "FAQPage",
    mainEntity: page.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [webPage, faqPage],
  };
}

export type {
  ComparePage,
  CompareRow,
  CompareCategory,
  CompareIconKey,
  KawaiiDynamicField,
  CompetitorPricingTier,
} from "./types";
export { getMarketingPlanContext } from "../plan-benefits";
export { resolveComparePage } from "./resolve";
export type { MarketingPlanContext } from "../plan-benefits";
