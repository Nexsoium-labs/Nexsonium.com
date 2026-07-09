// src/app/solutions/[slug]/opengraph-image.tsx
import { renderOgImage, OG_SIZE } from "@/lib/og/render";
import { SOLUTIONS, getSolution } from "@/data/solutions";

// No `export const runtime = "edge"` here: Next.js 15.3.5 build-fails
// ("cannot use both `export const runtime = 'edge'` and export
// `generateStaticParams`") when a metadata-image route pairs edge runtime
// with generateStaticParams — the route is fully statically generated at
// build time, which conflicts with an edge (on-demand) runtime
// declaration. fetch() (used by loadGoogleFont) is available in the
// default Node.js runtime too, so no functional loss.
export const alt = "Nexsonium Solutions";
export const size = OG_SIZE;
export const contentType = "image/png";

// Redundant with the sibling page.tsx's own generateStaticParams (Next
// auto-applies a dynamic segment's static params to its opengraph-image
// file too) — declared explicitly anyway so this file's build-time
// behavior is self-evident and never depends on trusting that inheritance
// silently. Harmless if Next dedupes it against the page's own list.
export function generateStaticParams() {
  return SOLUTIONS.map((solution) => ({ slug: solution.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = getSolution(slug);
  return renderOgImage({
    eyebrow: `SOLUTIONS · ${solution?.navLabel ?? slug.toUpperCase()}`,
    title: solution?.h1 ?? "Nexsonium Solutions",
  });
}
