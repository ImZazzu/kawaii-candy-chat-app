import type { MetadataRoute } from "next";
import { getAppUrl } from "@kawaii/core/config/app-url";
import { listComparePages } from "@kawaii/core/marketing/compare";
import { listGuideSitemapPaths } from "@kawaii/core/marketing/guides";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getAppUrl();
  const lastModified = new Date();

  const compareEntries: MetadataRoute.Sitemap = [
    {
      url: `${base}/compare`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    ...listComparePages().map((page) => ({
      url: `${base}/compare/${page.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];

  const guideEntries: MetadataRoute.Sitemap = listGuideSitemapPaths().map((path) => ({
    url: `${base}${path}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    { url: base, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${base}${DISCOVER_HOME}`, lastModified, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/register`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/login`, lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/terms`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/privacy`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    ...guideEntries,
    ...compareEntries,
  ];
}
