// src/app/blog/[slug]/opengraph-image.tsx
import { renderOgImage, OG_SIZE } from "@/lib/og/render";
import { BLOG_META, BLOG_SLUGS, type BlogSlug } from "@/lib/seo";

// No `export const runtime = "edge"` here — see the same-shaped
// solutions/[slug]/opengraph-image.tsx for why (Next.js 15.3.5 rejects
// edge runtime + generateStaticParams on a metadata-image route).
export const alt = "Nexsonium Journal";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return BLOG_SLUGS.map((slug) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = BLOG_META[slug as BlogSlug];
  return renderOgImage({
    eyebrow: "JOURNAL",
    title: meta?.title.replace(" — Nexsonium Journal", "") ?? "Nexsonium Journal",
  });
}
