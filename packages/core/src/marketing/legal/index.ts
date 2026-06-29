import { EFFECTIVE_DATE } from "./legal-config";
import { PRIVACY_SECTIONS } from "./privacy-sections";
import { TERMS_SECTIONS } from "./terms-sections";
import type { LegalDocument } from "./types";

export * from "./legal-config";
export * from "./types";
export { TERMS_SECTIONS } from "./terms-sections";
export { PRIVACY_SECTIONS } from "./privacy-sections";

export function getTermsDocument(): LegalDocument {
  return {
    title: "Terms of Service",
    description:
      "Terms governing your use of Kawaii Candy, including accounts, AI chat, billing, creator payouts, and community features.",
    lastUpdated: EFFECTIVE_DATE,
    sections: TERMS_SECTIONS,
  };
}

export function getPrivacyDocument(): LegalDocument {
  return {
    title: "Privacy Policy",
    description:
      "How Kawaii Candy collects, uses, shares, and protects your personal information.",
    lastUpdated: EFFECTIVE_DATE,
    sections: PRIVACY_SECTIONS,
  };
}
