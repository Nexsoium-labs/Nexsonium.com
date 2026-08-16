// src/components/sections/security/FourPillars.tsx
import { Reveal } from '@/components/motion/Reveal';
import { PILLARS } from '@/data/security';

export function FourPillars() {
  return (
    <section
      data-screen-label="Four pillars"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            <span className="text-aurum">01</span> — HOW TRUST IS BUILT
          </p>
        </Reveal>
        <div className="grid grid-cols-1 border-l border-t border-hairline sm:grid-cols-2">
          {PILLARS.map((pillar, i) => (
            <Reveal key={pillar.index} delay={i * 0.06}>
              <div className="h-full border-b border-r border-hairline bg-[rgba(233,228,216,0.02)] px-8 py-10 transition-colors duration-160 hover:border-hairline-elevated hover:bg-[rgba(233,228,216,0.045)]">
                <p className="mono-label m-0 mb-6 text-paper-faint">
                  {pillar.index}
                </p>
                {/* h2, not h3 — pillar titles are the first headings under the
                    page h1 (the eyebrow is a styled label). `text-h3` keeps the
                    visual size, so this is a semantics-only change. */}
                <h2 className="m-0 mb-3.5 font-serif text-h3 font-normal leading-snug">
                  {pillar.title}
                </h2>
                <p className="m-0 text-sm leading-relaxed text-paper-dim">
                  {pillar.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
