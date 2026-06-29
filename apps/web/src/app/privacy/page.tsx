import { buildPageMetadata } from "@/lib/seo";
import { getPrivacyDocument } from "@kawaii/core/marketing/legal";
import { LegalDocLayout } from "@/components/legal/legal-doc-layout";

const document = getPrivacyDocument();

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description: document.description,
  path: "/privacy",
});

export default function PrivacyPage() {
  return <LegalDocLayout document={document} />;
}
