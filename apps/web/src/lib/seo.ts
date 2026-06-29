import type { Metadata } from "next";
import { BRAND_NAME } from "@kawaii/core/config/brand";
import { getAppUrl } from "@kawaii/core/config/app-url";

export const siteName = BRAND_NAME;

export const defaultTitle = `${BRAND_NAME} — Create & Chat with AI Characters`;

export const defaultDescription =
  "Create any AI character on Kawaii Candy. Chat in real time, discover community bots, earn real money from fan tips, and grow your creator audience. Free to start.";

export const siteKeywords = [
  "AI character chat",
  "AI roleplay",
  "AI roleplay chat",
  "AI girlfriend",
  "AI girlfriend chat",
  "character ai alternative",
  "create AI characters",
  "character creator",
  "Kawaii Candy",
  "AI chatbot characters",
  "interactive fiction",
];

const ogImagePath = "/og-image.png";

function getSiteUrl(): string {
  return getAppUrl();
}

function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}

interface PageMetadataOptions {
  title?: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
  keywords?: string[];
}

export function buildPageMetadata({
  title = defaultTitle,
  description = defaultDescription,
  path = "/",
  noIndex = false,
  keywords = siteKeywords,
}: PageMetadataOptions = {}): Metadata {
  const url = absoluteUrl(path);
  const imageUrl = absoluteUrl(ogImagePath);

  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: defaultTitle,
      template: `%s | ${siteName}`,
    },
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      siteName,
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon.png", type: "image/png", sizes: "32x32" },
      ],
      apple: [{ url: "/favicon.png", type: "image/png", sizes: "32x32" }],
      shortcut: ["/favicon.ico"],
    },
  };
}

export const homeMetadata = buildPageMetadata({
  title: defaultTitle,
  description: defaultDescription,
  path: "/",
});
