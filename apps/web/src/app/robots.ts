import type { MetadataRoute } from "next";
import { getAppUrl } from "@kawaii/core/config/app-url";

export default function robots(): MetadataRoute.Robots {
  const base = getAppUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/settings", "/chat/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
