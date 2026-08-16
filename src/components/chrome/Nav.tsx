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
import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { NxTile } from "./NxTile";
import { NavTicker } from "@/components/systems/LivingTicker/NavTicker";
import { NAV_CTA, NAV_LINKS } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

const SCROLL_THRESHOLD = 40;
/** Matches the `min-[720px]` floor the desktop link row appears at. */
const NAV_LINK_FLOOR = 720;

export function Nav() {
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const scrolledRef = useRef(false);
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();

  // Below NAV_LINK_FLOOR the desktop link row is display:none. Phase-02 hid it
  // per tokens.md §8.9 but never specified a replacement, which left the five
  // primary routes unreachable from the header on mobile (/solutions was not in
  // the footer either, so it had no chrome path at all). This menu is that
  // replacement — it renders ONLY below the floor, so desktop is untouched.
  const [menuOpen, setMenuOpen] = useState(false);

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

  // Close on navigation — the drawer must never survive a route change.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Escape closes and returns focus to the trigger; a resize past the floor
  // closes too, so aria-expanded never describes a display:none button.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= NAV_LINK_FLOOR) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      ref={navRef}
      data-scrolled="false"
      data-menu-open={menuOpen}
      className="fixed inset-x-0 top-0 z-40 border-b border-transparent bg-transparent transition-[background-color,border-color,backdrop-filter] duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)] data-[menu-open=true]:border-hairline data-[scrolled=true]:border-hairline data-[menu-open=true]:bg-ink-0 data-[scrolled=true]:bg-ink-0 data-[scrolled=true]:backdrop-blur-md"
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

          {/* Menu trigger — below the link floor only. Two hairlines that cross
              into an X; no aurum, so the drawer adds no second gold accent. */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="nav-mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="-mr-2 grid h-11 w-11 place-items-center rounded-[2px] text-paper min-[720px]:hidden"
          >
            <span aria-hidden="true" className="relative block h-[11px] w-[18px]">
              <span
                className={`absolute left-0 top-0 block h-px w-full bg-current transition-transform duration-[240ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                  menuOpen ? "translate-y-[5px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-0 block h-px w-full translate-y-[10px] bg-current transition-transform duration-[240ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                  menuOpen ? "!translate-y-[5px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Deliberately NOT wrapped in AnimatePresence. Under LazyMotion's
          `domAnimation` bundle the exit tween ran (opacity hit 0) but the node
          was never unmounted, leaving an invisible panel whose links stayed
          keyboard-focusable — a real tab-trap for keyboard users. Plain
          conditional rendering unmounts synchronously; we keep the enter
          animation and forgo the 240ms exit fade, which is a trade worth making. */}
      {menuOpen && (
          <m.div
            id="nav-mobile-menu"
            // Opacity/translate only — NOT height:auto. Animating to "auto"
            // under LazyMotion's `domAnimation` feature bundle never resolved a
            // target height here: the panel mounted stuck at 1px and, because
            // the exit tween never completed, AnimatePresence never unmounted
            // it. Natural height + a transform tween is robust and cheaper.
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduced ? 0 : 0.24,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="border-t border-hairline bg-ink-0 min-[720px]:hidden"
          >
            <ul className="mx-auto flex max-w-[1200px] list-none flex-col px-8 py-1">
              {NAV_LINKS.map((link) => (
                <li key={link.href} className="border-b border-hairline last:border-b-0">
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isCurrent(link.href) ? "page" : undefined}
                    className={`block py-4 text-[15px] ${
                      isCurrent(link.href)
                        ? "text-paper"
                        : "text-paper-dim transition-colors duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-paper"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </m.div>
      )}
    </nav>
  );
}
