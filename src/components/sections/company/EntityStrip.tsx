// src/components/sections/company/EntityStrip.tsx
//
// Reuses the site-wide ENTITY constant (@/data/site.ts, phase-02) — the
// SAME registered-office/CIN placeholder strings the footer and every
// legal doc use. Never re-typed here, so there is exactly one place that
// updates when legal supplies the real address/CIN.

import { ENTITY } from '@/data/site';
import { SIGN_OFF } from '@/data/company';

export function EntityStrip() {
  return (
    <section
      data-screen-label="Entity strip"
      className="border-b border-hairline px-8 py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <p className="mono-label m-0 mb-2 tracking-[0.16em] text-paper-faint">
          {SIGN_OFF}
        </p>
        {/* Omitted until real values land — see ENTITY in @/data/site. */}
        {ENTITY.registeredOffice && (
          <p className="m-0 text-sm text-paper-faint">{ENTITY.registeredOffice}</p>
        )}
        {ENTITY.cin && <p className="m-0 text-sm text-paper-faint">{ENTITY.cin}</p>}
      </div>
    </section>
  );
}
