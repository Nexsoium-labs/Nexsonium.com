// src/components/chrome/PageStub.tsx
//
// Shared phase-02 route-stub layout: real eyebrow + serif H1 (+ optional
// sub) + a calm mono-label note on which phase builds the full page. Every
// route file in this task renders this instead of duplicating the same
// header markup 14 times (DRY).
//
// Aurum appears at most once per stub — on the eyebrow's leading
// index/symbol only (tokens.md §1: "max ONE appearance per viewport").
// Italic H1 words (pass them via the `h1` ReactNode using a plain <em>)
// stay plain paper, never aurum — believability-audit-v2 P1-5 discipline:
// aurum never doubles as both emphasis AND something else on the same view.

import type { ReactNode } from "react";
import Link from "next/link";
import { AtmosphereGlow } from "./AtmosphereGlow";

interface StubLink {
  label: string;
  href: string;
}

interface PageStubProps {
  /** Short leading eyebrow token rendered in aurum, e.g. "Nx", "01". Omit
   * for eyebrows with no natural index (e.g. the 404 caption, which is
   * its own bespoke component and doesn't use PageStub at all). */
  index?: string;
  /** Eyebrow text after the index (or the whole eyebrow if index is omitted). */
  eyebrow: string;
  h1: ReactNode;
  sub?: string;
  phaseNote: string;
  /** Optional flat list of child-route links (e.g. an index stub linking
   * to its dynamic slugs before the real card grid exists in a later
   * phase). Also what lets scripts/crawl-links.mjs discover dynamic
   * routes that the global Nav/Footer don't directly reference yet. */
  links?: StubLink[];
}

export function PageStub({ index, eyebrow, h1, sub, phaseNote, links }: PageStubProps) {
  return (
    <main className="relative overflow-hidden">
      <AtmosphereGlow variant="cool" className="absolute inset-x-0 top-0 h-[480px]" />
      <div className="relative mx-auto flex min-h-[70vh] max-w-[1200px] flex-col justify-center gap-6 px-8 py-24 md:py-35">
        <p className="mono-label text-paper-dim">
          {index ? <span className="text-aurum">{index}</span> : null}
          {index ? " · " : ""}
          {eyebrow}
        </p>
        <h1 className="max-w-[780px] font-serif text-display-xl">{h1}</h1>
        {sub ? <p className="measure text-body-lg text-paper-dim">{sub}</p> : null}
        {links && links.length > 0 ? (
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="mono-label text-paper-dim underline decoration-hairline underline-offset-4 transition-colors duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-paper"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mono-label mt-12 text-paper-faint">{phaseNote}</p>
      </div>
    </main>
  );
}
