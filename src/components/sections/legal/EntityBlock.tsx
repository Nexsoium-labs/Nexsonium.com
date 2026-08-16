// src/components/sections/legal/EntityBlock.tsx
//
// Master plan Cross-plan integration contract: every legal doc + the
// footer entity line names "Nexsonium Private Limited" + registered
// office + CIN. This component is that shared block, reused identically
// by all three /legal/[doc] pages via LegalBody below — never re-typed.

import { ENTITY } from '@/data/site';

export function EntityBlock() {
  return (
    <div className="mb-10 border border-hairline bg-[rgba(233,228,216,0.02)] px-6 py-5">
      <p className="mono-label m-0 mb-2 text-paper-faint">ENTITY</p>
      <p className="m-0 text-sm text-paper-dim">{ENTITY.name}</p>
      {/* Omitted until real values land — see ENTITY in @/data/site. Publishing
          "pending legal" inside a legal document is worse than omitting it. */}
      {ENTITY.registeredOffice && (
        <p className="m-0 text-sm text-paper-faint">{ENTITY.registeredOffice}</p>
      )}
      {ENTITY.cin && <p className="m-0 text-sm text-paper-faint">{ENTITY.cin}</p>}
    </div>
  );
}
