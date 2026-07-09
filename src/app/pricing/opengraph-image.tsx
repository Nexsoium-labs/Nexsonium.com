// src/app/pricing/opengraph-image.tsx
import { renderOgImage, OG_SIZE } from "@/lib/og/render";
import { ROUTE_SEO } from "@/lib/seo";

export const runtime = "edge";
export const alt = ROUTE_SEO["/pricing"].title;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOgImage({
    eyebrow: "PRICING",
    title: ROUTE_SEO["/pricing"].title,
  });
}
