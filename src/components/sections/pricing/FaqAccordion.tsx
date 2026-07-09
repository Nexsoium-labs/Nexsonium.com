'use client';

import { useId, useState } from 'react';
import { m } from 'motion/react';
import { EASE } from '@/lib/motion/constants';
import { usePrefersReducedMotion } from '@/lib/motion/reduced-motion';
import { faqEyebrow, faqItems } from '@/data/pricing';

const SPRING = { type: 'spring' as const, stiffness: 300, damping: 32, mass: 0.9 };

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const idBase = useId();

  return (
    <section
      data-screen-label="FAQ"
      className="relative border-t border-hairline bg-ink-0 px-8 py-24 text-paper"
    >
      <div className="mx-auto max-w-[800px]">
        <p className="m-0 mb-10 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
          <span className="text-aurum">{faqEyebrow.index}</span> — {faqEyebrow.label}
        </p>

        <div className="border-t border-hairline">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;
            const triggerId = `${idBase}-trigger-${index}`;
            const panelId = `${idBase}-panel-${index}`;

            return (
              <div key={item.question} className="border-b border-hairline">
                <h3 className="m-0">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-6 bg-transparent py-6 text-left font-sans text-[17px] font-medium text-paper transition-colors duration-150 hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-[-2px]"
                  >
                    <span>{item.question}</span>
                    <m.svg
                      aria-hidden="true"
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      className="shrink-0 text-paper-faint"
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={reducedMotion ? { duration: 0 } : { duration: 0.16, ease: EASE }}
                    >
                      <path
                        d="M2 5l5 5 5-5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </m.svg>
                  </button>
                </h3>

                <m.div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={false}
                  animate={{ height: isOpen ? 'auto' : 0 }}
                  transition={reducedMotion ? { duration: 0 } : SPRING}
                  style={{ overflow: 'hidden' }}
                >
                  <p className="m-0 max-w-[620px] pb-6 text-[15px] leading-[1.6] text-paper-dim">
                    {item.answer}
                  </p>
                </m.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
