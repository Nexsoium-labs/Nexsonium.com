// src/components/chrome/Nav.tsx
//
// Fixed nav. Transparent at top; after 40px of scroll it gains an ink-0
// background + bottom hairline + backdrop-blur, 420ms ease [0.16,1,0.3,1]
// (tokens.md §6). The scrolled/unscrolled toggle is written directly onto
// the DOM via a ref inside a passive scroll listener — NOT React state —
// so scrolling never triggers a React re-render; Tailwind's
// data-[scrolled=...] arbitrary variant drives the actual visual
// transition purely in CSS.
//
// Text links hidden below 720px (tokens.md §8.9 responsive floor — logo +
// demo CTA remain). NavTicker's rate context stays visible down to 640px
// (tokens.md §8.9: "ticker rate counter hidden below 640px" is the
// TICKER_RATE_LABEL specifically, not the whole ticker — this compact
// NavTicker shows only the rolling event text, so it is hidden below
// 640px as a unit to avoid a cramped nav on small tablets).
//
// Current-page link renders plain paper text (full brightness), never
// aurum — believability-audit-v2 P1-5: aurum must never double as a
// "you are here" indicator; it stays reserved for the CTA's accent below.

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NxTile } from "./NxTile";
import { NavTicker } from "@/components/systems/LivingTicker/NavTicker";
import { NAV_CTA, NAV_LINKS } from "@/data/site";

const SCROLL_THRESHOLD = 40;

export function Nav() {
  const navRef = useRef<HTMLElement>(null);
  const scrolledRef = useRef(false);
  const pathname = usePathname();

  useEffect(() => {
    const node = navRef.current;
    if (!node) return;

    const onScroll = () => {
      const isScrolled = window.scrollY > SCROLL_THRESHOLD;
      if (isScrolled !== scrolledRef.current) {
        scrolledRef.current = isScrolled;
        node.setAttribute("data-scrolled", String(isScrolled));
      }
    };

    onScroll(); // set initial state correctly for a mid-scroll page load
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      ref={navRef}
      data-scrolled="false"
      className="fixed inset-x-0 top-0 z-40 border-b border-transparent bg-transparent transition-[background-color,border-color,backdrop-filter] duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)] data-[scrolled=true]:border-hairline data-[scrolled=true]:bg-ink-0 data-[scrolled=true]:backdrop-blur-md"
    >
      <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between gap-8 px-8">
        <Link href="/" className="flex items-center gap-3.5" aria-label="Nexsonium home">
          <NxTile variant="nav" size={34} />
          <span className="font-mono text-[13px] tracking-[0.3em] text-paper">NEXSONIUM</span>
        </Link>

        <div className="hidden items-center gap-9 text-[14px] min-[720px]:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={
                isCurrent(link.href)
                  ? "text-paper"
                  : "text-paper-dim transition-colors duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-paper"
              }
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden min-[640px]:block">
            <NavTicker />
          </div>
          <Link
            href={NAV_CTA.href}
            className="mono-label whitespace-nowrap rounded-[2px] border border-aurum/40 bg-[rgba(233,228,216,0.02)] px-[22px] py-[11px] text-paper transition-colors duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-aurum"
          >
            {NAV_CTA.label}
          </Link>
        </div>
      </div>
    </nav>
  );
}
