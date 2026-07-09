// src/app/not-found.tsx
//
// copy.md §10 "404". Nav + Footer render globally from layout.tsx
// (phase-02 Task 7) — this route automatically satisfies
// believability-audit-v2 P0-4 (full nav parity, Security + Customers
// included) with zero nav code here (phase-09 plan D6). LostAgentDot adds
// the page's one living decoration; UndiscoveredElementTile adds the
// page's one aurum moment (the pulsing "?"). AtmosphereGlow stays static
// (no drift) — same calm-interior convention as every other page in this
// phase.

import type { Metadata } from 'next';
import Link from 'next/link';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { LostAgentDot } from '@/components/systems/LostAgentDot';
import { UndiscoveredElementTile } from '@/components/sections/notfound/UndiscoveredElementTile';
import { createMetadata } from '@/lib/seo';

export const metadata: Metadata = createMetadata('/404', {
  title: 'Undiscovered element — Nexsonium',
  description: 'This page isn’t on the table. The navigation above is — or start from the beginning.',
  noIndex: true,
});

export default function NotFound() {
  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-8 py-24">
      <AtmosphereGlow variant="cool" className="absolute inset-0" />
      <LostAgentDot className="opacity-70" />

      <div className="relative flex max-w-[560px] flex-col items-center gap-7 text-center">
        <UndiscoveredElementTile />

        <p className="mono-label text-paper-faint">ERROR 404 · UNCHARTED</p>
        <h1 className="font-serif text-display">Undiscovered element.</h1>
        <p className="measure text-body-lg text-paper-dim">
          This page isn’t on the table. The navigation above is — or start from the beginning.
        </p>
        <Link
          href="/"
          className="mono-label mt-4 rounded-[2px] border border-hairline px-[22px] py-[11px] text-paper transition-colors duration-160 hover:border-hairline-active focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
        >
          BACK TO HOME
        </Link>
      </div>
    </main>
  );
}
