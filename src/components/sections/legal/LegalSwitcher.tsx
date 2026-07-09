// src/components/sections/legal/LegalSwitcher.tsx
//
// Selected state per believability-audit-v2.md P0-3 (phase-09 plan D1):
// border-hairline-strong + rgba(233,228,216,0.04) background — NEVER
// aurum.

import Link from 'next/link';
import { LEGAL_DOCS, type LegalSlug } from '@/data/legal';

export function LegalSwitcher({ current }: { current: LegalSlug }) {
  return (
    <div role="tablist" aria-label="Legal document" className="mb-12 flex flex-wrap gap-2.5">
      {LEGAL_DOCS.map((doc) => {
        const selected = doc.slug === current;
        return (
          <Link
            key={doc.slug}
            href={`/legal/${doc.slug}`}
            role="tab"
            aria-selected={selected}
            aria-current={selected ? 'page' : undefined}
            className={
              selected
                ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper no-underline transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper-dim no-underline transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
            }
          >
            {doc.title}
          </Link>
        );
      })}
    </div>
  );
}
