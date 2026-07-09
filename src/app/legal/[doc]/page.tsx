// src/app/legal/[doc]/page.tsx
//
// DEVIATION FROM PLAN (forced, flagged to boss): `params` typed/awaited as
// a Promise per Next.js 15's generated route-type constraint — see
// solutions/[slug]/page.tsx's header comment for the full rationale.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/chrome/PageStub";
import { ENTITY } from "@/data/site";

// Locked slugs — design/linkmap.md rows 21–23. Titles are structural
// document names, not marketing copy — no v1.2-addendum-pending flag
// needed; the FULL bodies come from design/copy-v1.2-addendum.md §1 in
// phase-09 (extracted verbatim from export/Nexsonium - Legal.html).
const LEGAL_DOCS = {
  privacy: { h1: "Privacy Policy" },
  terms: { h1: "Terms of Service" },
  dpa: { h1: "Data Processing Agreement" },
} as const satisfies Record<string, { h1: string }>;

type LegalSlug = keyof typeof LEGAL_DOCS;

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(LEGAL_DOCS) as LegalSlug[]).map((doc) => ({ doc }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ doc: string }>;
}): Promise<Metadata> {
  const { doc } = await params;
  const entry = LEGAL_DOCS[doc as LegalSlug];
  return { title: entry ? `${entry.h1} — Nexsonium` : "Nexsonium" };
}

export default async function LegalDocPage({
  params,
}: {
  params: Promise<{ doc: string }>;
}) {
  const { doc } = await params;
  const entry = LEGAL_DOCS[doc as LegalSlug];
  if (!entry) notFound();

  return (
    <PageStub
      index="Nx"
      eyebrow="LEGAL"
      h1={entry.h1}
      sub={`${ENTITY.name} — full legal text below.`}
      phaseNote="Phase 09 renders the full body from design/copy-v1.2-addendum.md §1 (extracted verbatim), prefixed with the entity block (registered office + CIN)."
    />
  );
}
