// src/components/sections/security/Disclosure.tsx
import { Reveal } from '@/components/motion/Reveal';
import { DISCLOSURE } from '@/data/security';

export function Disclosure() {
  return (
    <section
      data-screen-label="Disclosure"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-8 text-paper-dim">
            <span className="text-aurum">03</span> — DISCLOSURE
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="measure flex flex-col gap-3">
            <a
              href={`mailto:${DISCLOSURE.email}`}
              className="font-mono text-body text-paper underline decoration-hairline underline-offset-4 transition-colors duration-160 hover:text-aurum"
            >
              {DISCLOSURE.email}
            </a>
            <p className="m-0 text-sm leading-relaxed text-paper-dim">
              {DISCLOSURE.policy}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
