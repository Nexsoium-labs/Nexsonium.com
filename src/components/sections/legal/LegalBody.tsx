// src/components/sections/legal/LegalBody.tsx
import { Reveal } from '@/components/motion/Reveal';
import { EntityBlock } from './EntityBlock';
import { JumpNav } from './JumpNav';
import { parseLegalSections } from '@/data/legal';
import type { LegalDoc } from '@/data/legal';

export function LegalBody({ doc }: { doc: LegalDoc }) {
  const sections = parseLegalSections(doc.rawBody);

  return (
    <section data-screen-label="Legal body" className="px-8 py-24 max-md:py-14">
      <div className="mx-auto flex max-w-[1200px] items-start gap-16">
        <div className="measure min-w-0 flex-1">
          <Reveal>
            <EntityBlock />
          </Reveal>
          <div className="flex flex-col gap-10">
            {sections.map((section, i) => (
              <Reveal key={section.id} delay={Math.min(i * 0.03, 0.24)}>
                <div id={section.id} className="scroll-mt-[120px]">
                  <h2 className="m-0 mb-4 font-serif text-h3 font-normal leading-snug">
                    {section.heading}
                  </h2>
                  <div className="flex flex-col gap-4 text-sm leading-relaxed text-paper-dim">
                    {section.paragraphs.map((paragraph, j) => (
                      <p key={j} className="m-0">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <JumpNav sections={sections} />
      </div>
    </section>
  );
}
