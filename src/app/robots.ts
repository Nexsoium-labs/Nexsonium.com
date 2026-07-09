// src/app/robots.ts
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /styleguide is already noindex + 404s in production (phase-01) —
        // this is defense in depth, not the only line of defense.
        disallow: ["/styleguide"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
