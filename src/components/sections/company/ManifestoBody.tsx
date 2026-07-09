// src/components/sections/company/ManifestoBody.tsx
//
// tokens.md §8.5 Trust rule: body text measure max 620px in full-width
// sections — .measure enforces this. Each paragraph is its own Reveal so
// the manifesto reads as a slow, deliberate unfold, not one block-reveal.

import { Reveal } from '@/components/motion/Reveal';
import { MANIFESTO_PARAGRAPHS } from '@/data/company';

export function ManifestoBody() {
  return (
    <section
      data-screen-label="Manifesto body"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="measure mx-auto flex flex-col gap-7 text-body-lg leading-relaxed text-paper-dim">
        {MANIFESTO_PARAGRAPHS.map((paragraph, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <p className="m-0">{paragraph}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
