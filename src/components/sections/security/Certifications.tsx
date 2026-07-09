// src/components/sections/security/Certifications.tsx
//
// Same five badges as @/data/site.ts COMPLIANCE_BADGES (footer) — a single
// ledger-safe claim, rendered twice, never diverging (phase-09 plan D5).

import { Reveal } from '@/components/motion/Reveal';
import { Stagger } from '@/components/motion/Stagger';
import { CERTIFICATIONS } from '@/data/security';

export function Certifications() {
  return (
    <section
      data-screen-label="Certifications"
      className="on-paper relative bg-paper px-8 py-30 text-ink-on-paper max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-12 text-paper-faint">
            <span className="text-aurum-deep">02</span> — CERTIFICATIONS
          </p>
        </Reveal>
        <Stagger className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {CERTIFICATIONS.map((cert) => (
            <div
              key={cert.label}
              className="border border-[rgba(12,12,16,0.14)] bg-[rgba(12,12,16,0.02)] px-6 py-8 transition-colors duration-160 hover:border-[rgba(12,12,16,0.24)]"
            >
              <p className="m-0 mb-2 font-serif text-h3 font-normal leading-snug text-ink-on-paper">
                {cert.label}
              </p>
              {cert.note ? (
                <p className="mono-label m-0 text-paper-faint">{cert.note}</p>
              ) : null}
            </div>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
