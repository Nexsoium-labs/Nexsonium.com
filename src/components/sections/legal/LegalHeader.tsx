// src/components/sections/legal/LegalHeader.tsx
import { Reveal } from '@/components/motion/Reveal';
import { LegalSwitcher } from './LegalSwitcher';
import type { LegalDoc } from '@/data/legal';

export function LegalHeader({ doc }: { doc: LegalDoc }) {
  return (
    <header
      data-screen-label="Legal header"
      className="relative border-b border-hairline px-8 pb-16 pt-[172px] max-md:pb-10"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <span className="text-aurum">Nx</span> — LEGAL
          </p>
        </Reveal>
        <Reveal delay={0.05}>
          <LegalSwitcher current={doc.slug} />
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="m-0 font-serif text-display leading-[1.06] tracking-[-0.02em]">
            {doc.title}
          </h1>
        </Reveal>
      </div>
    </header>
  );
}
