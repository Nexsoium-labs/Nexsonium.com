import { Reveal } from '@/components/motion/Reveal';
import { RevealLines } from '@/components/motion/RevealLines';
import { Stagger } from '@/components/motion/Stagger';
import { demoHero, demoLogoWall, demoQuote, demoSteps } from '@/data/demo';

/**
 * Left column of the /demo split screen. Zero aurum here (Decision D9
 * reserves the page's one resting aurum accent for the form's
 * StepProgress) — this column is pure paper/ink/hairline.
 */
export function DemoPitch() {
  return (
    <div className="flex flex-col gap-14 px-8 py-24 max-lg:px-6 max-lg:py-16">
      <div>
        <RevealLines
          as="h1"
          text={demoHero.h1}
          className="m-0 mb-6 text-balance font-serif text-[clamp(36px,4.5vw,52px)] font-normal leading-[1.1] tracking-[-0.015em]"
        />
        <Reveal delay={0.08}>
          <p className="m-0 max-w-[440px] text-[17px] leading-[1.6] text-paper-dim">{demoHero.sub}</p>
        </Reveal>
      </div>

      <Stagger className="flex flex-col gap-6">
        {demoSteps.map((step) => (
          <div key={step.index} className="flex gap-5 border-t border-hairline pt-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
              {step.index}
            </span>
            <div>
              <p className="m-0 mb-1.5 font-serif text-[19px] font-normal text-paper">{step.title}</p>
              <p className="m-0 max-w-[420px] text-[14px] leading-[1.55] text-paper-dim">{step.body}</p>
            </div>
          </div>
        ))}
      </Stagger>

      <Reveal delay={0.1}>
        <div className="border-t border-hairline pt-10">
          <p className="m-0 mb-5 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            {demoLogoWall.label}
          </p>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            {demoLogoWall.names.map((name) => (
              <span key={name} className="text-sm text-paper-dim">
                {name}
              </span>
            ))}
            <span className="font-mono text-xs tracking-[0.08em] text-paper-faint">
              {demoLogoWall.moreLabel}
            </span>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.14}>
        <figure className="m-0 flex max-w-[440px] gap-4 border-t border-hairline pt-10">
          <div
            role="img"
            aria-label={demoQuote.name}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-hairline-strong bg-ink-1 font-mono text-xs tracking-[0.1em] text-paper-dim"
          >
            {demoQuote.initials}
          </div>
          <div>
            <blockquote className="m-0 mb-2.5 font-serif text-[19px] leading-[1.4] tracking-[-0.01em] text-paper">
              “{demoQuote.quote}”
            </blockquote>
            <figcaption className="font-mono text-[11px] uppercase tracking-[0.16em] text-paper-faint">
              {demoQuote.name} · {demoQuote.role}
            </figcaption>
          </div>
        </figure>
      </Reveal>
    </div>
  );
}
