import { Reveal } from "@/components/motion/Reveal";
import { GrainOverlay } from "@/components/chrome/GrainOverlay";
import { production } from "@/data/home";

/**
 * Section 02 — IN PRODUCTION (the locked export's "paper band").
 * The one palette inversion on the whole page: paper background,
 * ink-on-paper text, aurum-deep as the on-paper accent (see D6 in the
 * phase-05 plan for the aurum-per-viewport accounting on this section).
 */
export function ProblemInterlude() {
  return (
    <section
      id="production"
      data-screen-label="Case study"
      className="on-paper relative overflow-hidden bg-paper px-8 py-35 text-ink-on-paper max-md:py-24"
    >
      <GrainOverlay opacity={0.035} className="pointer-events-none absolute inset-0" />

      <div className="relative mx-auto max-w-[1200px]">
        <Reveal>
          <p className="m-0 mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
            <span className="text-aurum-deep">{production.eyebrowIndex}</span>
            {" — "}
            {production.eyebrowLabel}
          </p>
        </Reveal>

        <Reveal>
          <blockquote className="m-0 mb-10 max-w-[880px] text-balance font-serif text-[clamp(32px,4vw,46px)] font-normal leading-[1.18] tracking-[-0.01em]">
            &ldquo;{production.quote}&rdquo;
          </blockquote>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mb-18">
            <div className="mb-4 h-px w-12 bg-aurum-deep" aria-hidden="true" />
            <p className="m-0 font-mono text-[11px] uppercase tracking-[0.2em] text-paper-faint">
              {production.attributionName} · {production.attributionRole}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {production.metrics.map((metric, i) => (
            <Reveal key={metric.caption} delay={0.1 + i * 0.02}>
              <div>
                <p className="m-0 mb-2 font-serif text-[34px] tracking-[-0.01em] text-ink-on-paper">
                  {metric.value}
                </p>
                <p className="m-0 max-w-[620px] text-sm leading-normal text-paper-dim">
                  {metric.caption}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.24}>
          <a
            href={production.caseStudyHref}
            className="mt-12 inline-block whitespace-nowrap border-b border-ink-on-paper/20 pb-0.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-150 hover:border-aurum-deep focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum-deep focus-visible:outline-offset-2"
          >
            {production.caseStudyLabel}
          </a>
        </Reveal>
      </div>
    </section>
  );
}
