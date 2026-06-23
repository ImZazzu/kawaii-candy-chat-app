import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/billing/app-url";

export default function robots(): MetadataRoute.Robots {
  const base = getAppUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/settings", "/dashboard", "/chat/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
