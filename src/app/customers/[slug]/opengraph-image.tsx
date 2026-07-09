// src/app/customers/[slug]/opengraph-image.tsx
import { renderOgImage, OG_SIZE } from "@/lib/og/render";
import { CASE_STUDIES, getCaseStudy } from "@/data/case-studies";

// No `export const runtime = "edge"` here — see the same-shaped
// solutions/[slug]/opengraph-image.tsx for why (Next.js 15.3.5 rejects
// edge runtime + generateStaticParams on a metadata-image route).
export const alt = "Nexsonium Customers";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return CASE_STUDIES.map((cs) => ({ slug: cs.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);
  return renderOgImage({
    eyebrow: "CUSTOMERS · CASE STUDY",
    title: caseStudy?.title ?? "Nexsonium Customers",
  });
}
