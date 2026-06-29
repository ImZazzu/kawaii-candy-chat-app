import type { MetadataRoute } from "next";
import { getAppUrl } from "@kawaii/core/config/app-url";
import { DISCOVER_HOME } from "@kawaii/core/navigation/paths";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getAppUrl();
  const lastModified = new Date();

  return [
    { url: base, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${base}${DISCOVER_HOME}`, lastModified, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/register`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/login`, lastModified, changeFrequency: "monthly", priority: 0.5 },
  ];
}
