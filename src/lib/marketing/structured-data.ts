import { BRAND_NAME } from "@/lib/brand";
import { getAppUrl } from "@/lib/billing/app-url";
import { defaultDescription } from "@/lib/seo";
import { homepageFaq } from "@/lib/marketing/faq";
import { DISCOVER_HOME } from "@/lib/discover/paths";

export function buildHomeStructuredData() {
  const base = getAppUrl();

  const website = {
    "@type": "WebSite",
    name: BRAND_NAME,
    url: base,
    description: defaultDescription,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${base}${DISCOVER_HOME}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const application = {
    "@type": "SoftwareApplication",
    name: BRAND_NAME,
    applicationCategory: "EntertainmentApplication",
    operatingSystem: "Web",
    url: base,
    description: defaultDescription,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  const faqPage = {
    "@type": "FAQPage",
    mainEntity: homepageFaq.map((item) => ({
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
    "@graph": [website, application, faqPage],
  };
}
