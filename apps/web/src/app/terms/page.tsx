import { buildPageMetadata } from "@/lib/seo";
import { getTermsDocument } from "@kawaii/core/marketing/legal";
import { LegalDocLayout } from "@/components/legal/legal-doc-layout";

const document = getTermsDocument();

export const metadata = buildPageMetadata({
  title: "Terms of Service",
  description: document.description,
  path: "/terms",
});

export default function TermsPage() {
  return <LegalDocLayout document={document} />;
}
