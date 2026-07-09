// src/app/legal/[doc]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LEGAL_DOCS, getLegalDoc } from '@/data/legal';
import { LegalHeader } from '@/components/sections/legal/LegalHeader';
import { LegalBody } from '@/components/sections/legal/LegalBody';
import {
  LEGAL_META,
  createMetadata,
  type LegalSlug as SeoLegalSlug,
} from '@/lib/seo';

interface PageProps {
  params: Promise<{ doc: string }>;
}

export function generateStaticParams() {
  return LEGAL_DOCS.map((doc) => ({ doc: doc.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { doc } = await params;
  const meta = LEGAL_META[doc as SeoLegalSlug];
  if (!meta) return {};
  return createMetadata(`/legal/${doc}`, meta);
}

export default async function LegalDocPage({ params }: PageProps) {
  const { doc: slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) notFound();

  return (
    <main>
      <LegalHeader doc={doc} />
      <LegalBody doc={doc} />
    </main>
  );
}
