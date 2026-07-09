// src/app/legal/[doc]/opengraph-image.tsx
import { renderOgImage, OG_SIZE } from "@/lib/og/render";
import { LEGAL_META, LEGAL_SLUGS, type LegalSlug } from "@/lib/seo";

// No `export const runtime = "edge"` here — see the same-shaped
// solutions/[slug]/opengraph-image.tsx for why (Next.js 15.3.5 rejects
// edge runtime + generateStaticParams on a metadata-image route).
export const alt = "Nexsonium Legal";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return LEGAL_SLUGS.map((doc) => ({ doc }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ doc: string }>;
}) {
  const { doc } = await params;
  const meta = LEGAL_META[doc as LegalSlug];
  return renderOgImage({
    eyebrow: "LEGAL",
    title: meta?.title.replace(" — Nexsonium", "") ?? "Nexsonium Legal",
  });
}
