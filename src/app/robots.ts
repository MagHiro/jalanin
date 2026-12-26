import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/dashboard", "/apply", "/auth", "/api", "/dev"],
      },
    ],
    sitemap: `${siteOrigin}/sitemap.xml`,
  };
}
