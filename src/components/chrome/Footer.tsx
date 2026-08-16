// src/components/chrome/Footer.tsx
//
// Full footer, built entirely from data/site.ts. No office clocks — ADR-003
// (design/decisions/ADR-003-footer-clocks-cut.md): the locked export footer
// carries no live-location element and none is reintroduced here. Nx tile
// uses variant="nav" (border + glyph only) per tokens.md §8.1: chrome
// borders are always hairline-strong, never aurum — the footer carries
// zero aurum anywhere. Server Component — no client interactivity beyond
// next/link, so it ships zero extra client JS.

import Link from "next/link";
import { NxTile } from "./NxTile";
import {
  COMPLIANCE_BADGES,
  ENTITY,
  FOOTER_COLUMNS,
  FOOTER_LEGAL_LINE,
  FOOTER_TAGLINE,
} from "@/data/site";

export function Footer() {
  return (
    <footer className="relative border-t border-hairline bg-ink-0">
      <div className="mx-auto max-w-[1200px] px-8 py-24 md:py-35">
        <div className="mb-24 flex flex-wrap gap-16">
          <div className="flex-[0_1_280px]">
            <NxTile variant="nav" size={56} className="mb-5" />
            <p className="text-small text-paper-faint">{FOOTER_TAGLINE}</p>
          </div>

          <div className="flex flex-1 flex-wrap gap-16">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading} className="flex flex-col gap-3.5 text-small">
                <span className="mono-label mb-1.5 text-paper-faint">{column.heading}</span>
                {column.links.map((link) => (
                  <Link
                    key={`${column.heading}-${link.label}`}
                    href={link.href}
                    className="text-paper-dim transition-colors duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-paper"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-hairline pt-8">
          <span className="mono-label text-paper-faint">CERTIFIED</span>
          {COMPLIANCE_BADGES.map((badge) => (
            <span key={badge} className="mono-label text-paper-faint">
              {badge}
            </span>
          ))}
        </div>

        <div className="mb-8 border-t border-hairline pt-8 text-small text-paper-faint">
          <p>{ENTITY.name}</p>
          {/* Omitted until real values land — see ENTITY in @/data/site. */}
          {ENTITY.registeredOffice && <p>{ENTITY.registeredOffice}</p>}
          {ENTITY.cin && <p>{ENTITY.cin}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-8">
          <p className="mono-label tracking-[0.16em] text-paper-faint">{FOOTER_LEGAL_LINE}</p>
        </div>
      </div>
    </footer>
  );
}
