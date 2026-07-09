# NEXSONIUM — Phase 02: Chrome Skeletons — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Workers implement and verify each task; workers **never run `git`** — the boss reviews the full phase diff and makes one commit at the end (Task 10).

**Goal:** Build the global chrome (`NxTile`, `Nav`, `Footer`, enter-only `PageTransition`, `LivingTicker`) and stub all 24 rendered routes with real copy H1s, wired into the root layout, so nothing 404s and `scripts/crawl-links.mjs` proves zero dead links across every nav/footer label **now** — not at phase-10.

**Architecture:** `src/data/site.ts` is the single typed registry every chrome component reads from (nav links, footer columns, entity/compliance copy) — components never hardcode a label or href a second time. `NxTile` implements tokens.md §7's periodic-table mark in two variants (`full` = content-grade tile with atomic-number/mass slots, `nav` = chrome-grade border+glyph only, per §8.1's binding rule that chrome borders are always `hairline-strong`, never aurum). `Nav` toggles its scrolled state through a DOM attribute written via a ref inside a passive scroll listener (zero React re-renders on scroll) and drives the visual transition purely with a Tailwind `data-[scrolled=true]:` variant. `Footer` renders `FOOTER_COLUMNS` from `site.ts`. `template.tsx` is Next's per-route remount hook, used for an enter-only film-cut (App Router exit animations are unreliable — master-plan risk #3). `LivingTicker` is a `TickerProvider` (one root-owned interval, visibility-paused) feeding a compact `NavTicker` (LIVE dot + `AnimatePresence` text roll); the full no-repeat shuffle engine is phase-03 work — this phase ships the starter event set verbatim from copy.md §1. All 14 route **files** (producing 24 rendered routes via `generateStaticParams` on the three dynamic segments) render a shared `PageStub` component so 14 near-identical headers aren't hand-duplicated. `scripts/crawl-links.mjs` builds, starts a production server, BFS-crawls every internal link from `/`, asserts 200, separately probes an unknown URL for a real 404, and gates on the total route count.

**Tech Stack:** Next.js 15 App Router · TypeScript strict · Tailwind v4 (`@theme` tokens + `data-[attr=value]:` / `min-[Npx]:` arbitrary variants) · `motion` (`m.*` inside the root `LazyMotion` from phase-01) · Node 20 global `fetch` (crawler, zero extra deps).

---

## Assumptions carried from phase-00 / phase-01 (do not re-verify, but flag to boss if any is false)

- Repo root `C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE`; `next build` green; `tsconfig.json` has `"@/*": ["./src/*"]`.
- `design/linkmap.md` (phase-00) is the LOCKED 24-route registry — this plan's routes/slugs/labels are copied from it verbatim, including the blog slugs `the-audit-is-the-product` / `why-we-bill-on-runs-not-seats` / `the-60-ceiling` and the case-study slugs `castellan-energy` / `marren-health` / `arclight-logistics`.
- `design/decisions/ADR-003-footer-clocks-cut.md` (no footer clocks) and `ADR-004-solutions-index-baseline-exempt.md` (`/solutions` index has no export baseline, boss reviews its screenshots directly) are both in force.
- From phase-01: `src/app/globals.css` ships the full `@theme` (colors, type scale, `--duration-*`, `--ease-signature`, `.mono-label`, `.measure`, `.section-y`, `.hairline-card` utilities); `src/lib/motion/constants.ts` exports `EASE`, `EASE_CSS`, `DUR`; `src/lib/motion/reduced-motion.ts` exports `usePrefersReducedMotion`; `src/lib/motion/lenis.tsx` exports `LenisProvider`; `src/components/chrome/{GrainOverlay,AtmosphereGlow}.tsx` exist; `src/app/layout.tsx` currently wraps `{children}` in `MotionConfig reducedMotion="user"` → `LazyMotion features={domAnimation} strict` → `LenisProvider` → `GrainOverlay` (Task 7 below adds to this, not replaces the motion wiring).
- `src/lib/fonts.ts` exports `instrumentSerif`, `instrumentSans`, `ibmPlexMono` (each with a `.variable`).
- Package scripts already include `dev`, `build`, `start`, `lint`, `typecheck`.

All PowerShell commands assume the working directory is already the repo root. If not:

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
```

## File manifest (this phase creates or modifies)

| File | Action | Task |
|---|---|---|
| `src/data/site.ts` | create | 1 |
| `src/components/chrome/NxTile.tsx` | create | 2 |
| `src/components/chrome/Nav.tsx` | create | 3 |
| `src/components/chrome/Footer.tsx` | create | 4 |
| `src/app/template.tsx` | create | 5 |
| `src/data/ticker-events.ts` | create | 6 |
| `src/components/systems/LivingTicker/TickerProvider.tsx` | create | 6 |
| `src/components/systems/LivingTicker/NavTicker.tsx` | create | 6 |
| `src/app/layout.tsx` | modify | 7 |
| `src/components/chrome/PageStub.tsx` | create | 8 |
| `src/app/page.tsx` | modify (replace phase-00 canary) | 8 |
| `src/app/platform/page.tsx` | create | 8 |
| `src/app/solutions/page.tsx` | create | 8 |
| `src/app/solutions/[slug]/page.tsx` | create | 8 |
| `src/app/customers/page.tsx` | create | 8 |
| `src/app/customers/[slug]/page.tsx` | create | 8 |
| `src/app/pricing/page.tsx` | create | 8 |
| `src/app/company/page.tsx` | create | 8 |
| `src/app/security/page.tsx` | create | 8 |
| `src/app/demo/page.tsx` | create | 8 |
| `src/app/blog/page.tsx` | create | 8 |
| `src/app/blog/[slug]/page.tsx` | create | 8 |
| `src/app/legal/[doc]/page.tsx` | create | 8 |
| `src/app/not-found.tsx` | create | 8 |
| `scripts/crawl-links.mjs` | create | 9 |
| `package.json` | modify (`crawl` script) | 9 |
| — (boss commit) | — | 10 |

---

### Task 1: `src/data/site.ts` — typed nav + footer registry

**Files:**
- Create: `src/data/site.ts`

Labels below are locked from three sources: `design/linkmap.md` (route slugs), `design/copy.md` §10 (footer tagline/legal line, Trust badges reused from §1), and the locked export's real nav/footer markup (grepped 2026-07-09 from `export/Nexsonium - Home.html`: nav uses the literal label **"Product"** for `/platform`; the footer's PRODUCT column instead labels that same route **"Platform"** — both point at the same route, this asymmetry is in the locked export itself, not an error).

- [ ] **Step 1: Write `src/data/site.ts`**

```ts
// src/data/site.ts
//
// Typed nav + footer registry for all 24 routes. Slugs are LOCKED by
// design/linkmap.md (phase-00) — do not rename without updating that file
// (and design/decisions/ADR-004 for the /solutions index) in lockstep.
// Sources: design/copy.md §10 (footer tagline/legal line, §1 Trust badges
// reused below), design/tokens.md §8.9 (responsive floors), the locked
// export's real nav/footer markup (export/Nexsonium - Home.html, grepped
// 2026-07-09), and design/copy-v1.2-addendum.md (entity block, phase-00
// Task 11 — registered office + CIN are placeholders pending legal).

export interface NavLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

/**
 * Top nav, left-to-right. "Product" is the export's literal nav label for
 * the /platform route. Security is included per believability-audit-v2
 * P0-4 (nav parity — Security must appear in the primary nav on every
 * page, not just the footer).
 */
export const NAV_LINKS: NavLink[] = [
  { label: "Product", href: "/platform" },
  { label: "Solutions", href: "/solutions" },
  { label: "Customers", href: "/customers" },
  { label: "Security", href: "/security" },
  { label: "Pricing", href: "/pricing" },
];

/**
 * Aurum CTA, rendered separately from NAV_LINKS — it is a button, not a
 * text link, and it carries the nav's one permitted aurum accent
 * (tokens.md §1: "eyebrow index, an italic word, OR a focus ring" — the
 * CTA's aurum-tinted border/hover is the nav's designated use; it never
 * doubles as an aurum fill at rest, per the "never a button background at
 * rest" rule).
 */
export const NAV_CTA: NavLink = { label: "Book a demo", href: "/demo" };

// design/linkmap.md row 17 requires "Blog" to resolve as a Nav/Footer
// label; the raw export's footer predates the Blog route and has no such
// entry, so it is added here under COMPANY (Manifesto/Customers/Blog/
// Careers/Contact) — the only footer addition beyond the locked export.
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "PRODUCT",
    links: [
      { label: "Platform", href: "/platform" },
      { label: "Integrations", href: "/platform#integrations" },
      { label: "Pricing", href: "/pricing" },
      { label: "Security", href: "/security" },
    ],
  },
  {
    heading: "SOLUTIONS",
    links: [
      { label: "Finance Operations", href: "/solutions/finance" },
      { label: "Healthcare Operations", href: "/solutions/healthcare" },
      { label: "Energy & Industrial", href: "/solutions/energy" },
      { label: "Logistics & Supply Chain", href: "/solutions/logistics" },
      { label: "Insurance", href: "/solutions/insurance" },
    ],
  },
  {
    heading: "COMPANY",
    links: [
      { label: "Manifesto", href: "/company" },
      { label: "Customers", href: "/customers" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/company" },
      { label: "Contact", href: "/demo" },
    ],
  },
  {
    heading: "LEGAL",
    links: [
      { label: "Privacy", href: "/legal/privacy" },
      { label: "Terms", href: "/legal/terms" },
      { label: "DPA", href: "/legal/dpa" },
    ],
  },
];

/** copy.md §10 Footer. */
export const FOOTER_TAGLINE = "The element of autonomous operations.";
export const FOOTER_LEGAL_LINE =
  "© 2026 NEXSONIUM PRIVATE LIMITED · NX · EST. 2022 · 284.07";

/**
 * copy.md §1 Trust badges, reused verbatim in the footer as compliance
 * mono-text — same wording/order as the Home Trust section, so the
 * claim stays single-sourced rather than re-authored.
 */
export const COMPLIANCE_BADGES = [
  "SOC 2 TYPE II",
  "ISO 27001",
  "HIPAA",
  "GDPR",
  "FEDRAMP (IN PROCESS)",
] as const;

/**
 * design/copy-v1.2-addendum.md entity block (phase-00 Task 11). Registered
 * office and CIN are explicit, flagged placeholders pending legal — not
 * fabricated facts. Update both the moment phase-00's addendum is
 * finalized with real values.
 */
export const ENTITY = {
  name: "Nexsonium Private Limited",
  registeredOffice:
    "Registered office address — pending legal, to be supplied before go-live",
  cin: "CIN — pending legal (format U74999KA2022PTC000000)",
} as const;
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors. (Nothing imports this file yet — Tasks 3/4/8 wire it — so this only proves the file itself is syntactically valid.)

---

### Task 2: `src/components/chrome/NxTile.tsx` — the periodic-table mark

**Files:**
- Create: `src/components/chrome/NxTile.tsx`

tokens.md §7 (the tile) + §8.1's binding rule: nav/footer tile border is **always** `hairline-strong`, **never** aurum — aurum belongs to content (eyebrow indices, hero tile, focus rings), never to chrome.

- [ ] **Step 1: Write the component**

```tsx
// src/components/chrome/NxTile.tsx
//
// tokens.md §7 — the periodic-table Nx tile, and §8.1's binding rule: nav +
// footer tile border is ALWAYS hairline-strong, never aurum (aurum belongs
// to content — eyebrow indices, hero tile, focus rings — never to chrome).
//
// variant="full" -> the full periodic-table tile: outer hairline border +
//                    inner keyline (offset 6), atomic-number slot "2022"
//                    top-left, "Nx" optically centered (Instrument Serif),
//                    "NEXSONIUM" mono +0.3em beneath, "AUTONOMOUS
//                    OPERATIONS" in paper-faint beneath that, mass slot
//                    "284.07" top-right. Reserved for content placements
//                    (a future About/hero moment) — never nav/footer chrome.
// variant="nav"  -> border (hairline-strong) + "Nx" glyph only, per
//                    tokens.md §7's explicit "Nav variant: border + Nx
//                    only, 34px" rule. Used in Nav.tsx and Footer.tsx; the
//                    `size` prop lets Footer render it larger (56px) while
//                    keeping the same simplified nav-style markup, matching
//                    the locked export's footer mark.

interface NxTileProps {
  variant: "full" | "nav";
  size?: number;
  className?: string;
}

export function NxTile({ variant, size, className = "" }: NxTileProps) {
  if (variant === "nav") {
    const dimension = size ?? 34;
    return (
      <svg
        width={dimension}
        height={dimension}
        viewBox="0 0 40 40"
        aria-hidden="true"
        className={className}
      >
        <rect
          x="0.5"
          y="0.5"
          width="39"
          height="39"
          fill="none"
          stroke="var(--color-hairline-strong)"
        />
        <text
          x="20"
          y="27"
          textAnchor="middle"
          fontFamily="var(--font-serif)"
          fontSize="20"
          fill="var(--color-paper)"
        >
          Nx
        </text>
      </svg>
    );
  }

  const dimension = size ?? 160;
  return (
    <svg
      width={dimension}
      height={dimension}
      viewBox="0 0 160 160"
      role="img"
      aria-label="Nx — Nexsonium, the element of autonomous operations, founded 2022"
      className={className}
    >
      {/* outer hairline border */}
      <rect x="0.5" y="0.5" width="159" height="159" fill="none" stroke="var(--color-hairline-strong)" />
      {/* inner keyline, offset 6 */}
      <rect x="6.5" y="6.5" width="147" height="147" fill="none" stroke="var(--color-hairline)" />

      {/* atomic-number slot, top-left */}
      <text x="16" y="26" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="0.05em" fill="var(--color-paper-faint)">
        2022
      </text>

      {/* mass slot, top-right */}
      <text x="144" y="26" textAnchor="end" fontFamily="var(--font-mono)" fontSize="10" letterSpacing="0.05em" fill="var(--color-paper-faint)">
        284.07
      </text>

      {/* symbol, optically centered */}
      <text x="80" y="90" textAnchor="middle" fontFamily="var(--font-serif)" fontSize="48" fontWeight="400" fill="var(--color-paper)">
        Nx
      </text>

      {/* NEXSONIUM, mono +0.3em */}
      <text x="80" y="122" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="0.3em" fill="var(--color-paper)">
        NEXSONIUM
      </text>

      {/* AUTONOMOUS OPERATIONS, paper-faint */}
      <text x="80" y="136" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="7" letterSpacing="0.16em" fill="var(--color-paper-faint)">
        AUTONOMOUS OPERATIONS
      </text>
    </svg>
  );
}
```

`var(--color-*)` resolves directly in the browser because phase-01's `@theme` block compiles those tokens into real `:root`-scoped CSS custom properties — inline SVG attributes can reference them exactly like any other CSS value, no Tailwind class needed on the SVG primitives.

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 3: `src/components/chrome/Nav.tsx` — fixed nav, scroll condense, responsive floors

**Files:**
- Create: `src/components/chrome/Nav.tsx`

- [ ] **Step 1: Write the component**

```tsx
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
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors. (`NavTicker` doesn't exist yet — this is expected to fail on that one import until Task 6 lands; if working the tasks strictly in order, come back and re-run this check after Task 6, or stub `NavTicker` temporarily. Do not skip the recheck.)

---

### Task 4: `src/components/chrome/Footer.tsx` — full footer from `site.ts`

**Files:**
- Create: `src/components/chrome/Footer.tsx`

- [ ] **Step 1: Write the component**

```tsx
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
          <p>{ENTITY.registeredOffice}</p>
          <p>{ENTITY.cin}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-8">
          <p className="mono-label tracking-[0.16em] text-paper-faint">{FOOTER_LEGAL_LINE}</p>
        </div>
      </div>
    </footer>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 5: `src/app/template.tsx` — enter-only film-cut page transition

**Files:**
- Create: `src/app/template.tsx`

- [ ] **Step 1: Write the template**

```tsx
// src/app/template.tsx
//
// Enter-only "film-cut" page transition. App Router exit animations are
// unreliable (master-plan risk #3), so this only animates ON MOUNT of the
// new route: a black overlay + a pulsing "Nx" glyph that fades OUT over
// 400ms, revealing the page beneath it. Next.js re-mounts template.tsx on
// every route change (unlike layout.tsx, which persists) — that remount is
// exactly the hook this needs, no router-event wiring required.
//
// Reduced motion: 200ms opacity-only fade, no pulse (tokens.md §6).
//
// The overlay stays mounted (pointer-events-none) after it fades to 0
// rather than unmounting — simplest reliable enter-only behavior, avoids
// AnimatePresence exit-animation complexity this ADR explicitly steers
// away from. z-[90] sits above GrainOverlay's z-[70] so the cut is the
// top-most layer during the transition.

"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface TemplateProps {
  children: ReactNode;
}

export default function Template({ children }: TemplateProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <>
      <m.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-ink-0"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={
          reducedMotion
            ? { duration: 0.2, ease: "linear" }
            : { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
        }
        style={{ willChange: "opacity" }}
      >
        {!reducedMotion && (
          <m.span
            className="font-serif text-[32px] text-paper"
            initial={{ opacity: 0.35 }}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            Nx
          </m.span>
        )}
      </m.div>
      {children}
    </>
  );
}
```

- [ ] **Step 2: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 6: `src/components/systems/LivingTicker/` — TickerProvider + NavTicker + starter events

**Files:**
- Create: `src/data/ticker-events.ts`
- Create: `src/components/systems/LivingTicker/TickerProvider.tsx`
- Create: `src/components/systems/LivingTicker/NavTicker.tsx`

The starter event set is copy.md §1's four literal sample events, verbatim — no new numbers invented. The full no-repeat shuffle engine (many more events, weighted rotation) is phase-03's `HeroTicker`/dock-into-nav work; this phase only needs a correct, honest rotation for the nav.

- [ ] **Step 1: Write `src/data/ticker-events.ts`**

```ts
// src/data/ticker-events.ts
//
// Starter ticker event set — copy.md §1's four literal sample events plus
// the live rate line. These are the ONLY events wired in phase-02; the
// full no-repeat shuffle engine (many more events, weighted rotation, no
// immediate repeats) is phase-03's HeroTicker/dock-into-nav work. Every
// number below is copy.md law, verbatim — do not add new events with new
// numbers here without first adding them to design/copy-v1.2-addendum.md's
// NUMBERS-LEDGER reconciliation (check-content.mjs, phase-10, will fail on
// any rendered number outside the ledger).

export interface TickerEvent {
  id: string;
  agent: string;
  action: string;
  system: string;
  metric: string;
}

export const TICKER_RATE_LABEL = "LIVE · SYSTEM ACTIVITY — 418,000 EVENTS/HR";

export const TICKER_EVENTS: TickerEvent[] = [
  {
    id: "nx-114",
    agent: "AGENT NX-114",
    action: "RECONCILED 2,341 INVOICES",
    system: "SAP S/4HANA",
    metric: "3.1S",
  },
  {
    id: "nx-067",
    agent: "AGENT NX-067",
    action: "PRIOR-AUTH APPROVED",
    system: "EPIC",
    metric: "4.2S",
  },
  {
    id: "nx-231",
    agent: "AGENT NX-231",
    action: "REBOOKED 14 SHIPMENTS",
    system: "ORACLE TMS",
    metric: "2.4S",
  },
  {
    id: "nx-019",
    agent: "AGENT NX-019",
    action: "EVIDENCE EXPORTED",
    system: "Q2 AUDIT",
    metric: "0 EXCEPTIONS",
  },
];

export function formatTickerEvent(event: TickerEvent): string {
  return `${event.agent} · ${event.action} · ${event.system} · ${event.metric}`;
}
```

- [ ] **Step 2: Write `src/components/systems/LivingTicker/TickerProvider.tsx`**

```tsx
// src/components/systems/LivingTicker/TickerProvider.tsx
//
// One interval, owned once at the root layout. Cycles TICKER_EVENTS on a
// 3.4s beat (matches the locked export's Hero motion comment: "ticker
// events slide+fade every 3.4s"). Pauses via the Page Visibility API so a
// backgrounded tab doesn't burn cycles or desync from a re-focused tab.
//
// Reduced motion does NOT stop the rotation (the ticker is live data, not
// decoration) — it only tells consumers (NavTicker) to swap text instantly
// instead of animating the swap; that gating lives in NavTicker, not here.

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { TICKER_EVENTS, type TickerEvent } from "@/data/ticker-events";

const TICK_MS = 3400;

interface TickerContextValue {
  currentEvent: TickerEvent;
  index: number;
}

const TickerContext = createContext<TickerContextValue | null>(null);

export function useTicker(): TickerContextValue {
  const ctx = useContext(TickerContext);
  if (!ctx) {
    throw new Error("useTicker must be used within a TickerProvider");
  }
  return ctx;
}

interface TickerProviderProps {
  children: ReactNode;
}

export function TickerProvider({ children }: TickerProviderProps) {
  const [index, setIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const start = () => {
      if (intervalRef.current) return;
      intervalRef.current = setInterval(() => {
        setIndex((i) => (i + 1) % TICKER_EVENTS.length);
      }, TICK_MS);
    };

    const stop = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // Safe: index is always produced by `% TICKER_EVENTS.length`, so this
  // indexed access is in-bounds even under noUncheckedIndexedAccess.
  const currentEvent = TICKER_EVENTS[index % TICKER_EVENTS.length]!;

  return (
    <TickerContext.Provider value={{ currentEvent, index }}>
      {children}
    </TickerContext.Provider>
  );
}
```

- [ ] **Step 3: Write `src/components/systems/LivingTicker/NavTicker.tsx`**

```tsx
// src/components/systems/LivingTicker/NavTicker.tsx
//
// Compact ticker for the nav bar: a LIVE signal dot (CSS pulse, killed
// under reduced motion via Tailwind's motion-reduce: variant) + rolling
// event text via AnimatePresence (mode="wait", 160ms cross-fade+slide).
// Reduced motion swaps text instantly (no AnimatePresence enter/exit
// animation) per tokens.md §6.

"use client";

import { AnimatePresence, m } from "motion/react";
import { formatTickerEvent } from "@/data/ticker-events";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";
import { useTicker } from "./TickerProvider";

export function NavTicker() {
  const { currentEvent } = useTicker();
  const reducedMotion = usePrefersReducedMotion();
  const text = formatTickerEvent(currentEvent);

  return (
    <div
      className="flex items-center gap-2.5 font-mono text-[12px] text-paper-faint"
      data-ticker={currentEvent.id}
    >
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
      </span>
      <div className="w-[280px] overflow-hidden">
        {reducedMotion ? (
          <span className="block truncate">{text}</span>
        ) : (
          <AnimatePresence mode="wait">
            <m.span
              key={currentEvent.id}
              className="block truncate"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {text}
            </m.span>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Typecheck (re-run Task 3's check too — `Nav.tsx`'s `NavTicker` import now resolves)**

```powershell
npx tsc --noEmit
```

Expected: no errors.

---

### Task 7: Root layout wiring — `src/app/layout.tsx`

**Files:**
- Modify: `src/app/layout.tsx` (phase-01 wired fonts + `MotionConfig` + `LazyMotion` + `LenisProvider` + `GrainOverlay`; this task adds the global chrome around `{children}` — overwrite the whole file with the version below, which is phase-01's file plus `TickerProvider`/`Nav`/`Footer`)

- [ ] **Step 1: Overwrite `src/app/layout.tsx`**

```tsx
// src/app/layout.tsx
//
// Phase-02 adds the global chrome: TickerProvider (one root-level ticker
// interval, per LivingTicker/TickerProvider.tsx), Nav (fixed, docks its
// own NavTicker), the page content, and Footer. GrainOverlay/LenisProvider/
// MotionConfig/LazyMotion wiring is unchanged from phase-01.
// src/app/template.tsx (Task 5) sits INSIDE {children} automatically via
// Next.js's file convention — no import needed here — and applies the
// enter-only film-cut on every route change.

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LazyMotion, domAnimation, MotionConfig } from "motion/react";
import { Footer } from "@/components/chrome/Footer";
import { GrainOverlay } from "@/components/chrome/GrainOverlay";
import { Nav } from "@/components/chrome/Nav";
import { TickerProvider } from "@/components/systems/LivingTicker/TickerProvider";
import { ibmPlexMono, instrumentSans, instrumentSerif } from "@/lib/fonts";
import { LenisProvider } from "@/lib/motion/lenis";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXSONIUM — Autonomous Operations",
  description: "Nx, the element of autonomous operations.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${instrumentSans.variable} ${ibmPlexMono.variable}`}
    >
      <body className="bg-ink-0 font-sans text-paper antialiased">
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domAnimation} strict>
            <LenisProvider>
              <GrainOverlay />
              <TickerProvider>
                <Nav />
                {children}
                <Footer />
              </TickerProvider>
            </LenisProvider>
          </LazyMotion>
        </MotionConfig>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Full typecheck + lint**

```powershell
npx tsc --noEmit
npm run lint
```

Expected: both clean. This is the first point every phase-01 primitive AND every phase-02 chrome component are wired together in one tree — if any prop/export drifted, this is where it surfaces.

---

### Task 8: `PageStub` + all 14 route files (24 rendered routes)

**Files:**
- Create: `src/components/chrome/PageStub.tsx`
- Modify: `src/app/page.tsx` (replace the phase-00 token-canary content)
- Create: `src/app/platform/page.tsx`, `src/app/solutions/page.tsx`, `src/app/solutions/[slug]/page.tsx`, `src/app/customers/page.tsx`, `src/app/customers/[slug]/page.tsx`, `src/app/pricing/page.tsx`, `src/app/company/page.tsx`, `src/app/security/page.tsx`, `src/app/demo/page.tsx`, `src/app/blog/page.tsx`, `src/app/blog/[slug]/page.tsx`, `src/app/legal/[doc]/page.tsx`, `src/app/not-found.tsx`

Copy provenance for every route below: copy.md verbatim where copy.md provides it; where copy.md has no page-level copy and the locked export does (the `/customers` and `/blog` INDEX pages — `Nexsonium - Customers.html` / `Nexsonium - Blog.html` — as distinct from their per-item templates), that export copy is used and flagged **v1.2-addendum-pending** per standing policy, pending promotion into `design/copy-v1.2-addendum.md`. `/solutions` (the index, not the per-function template) has no export reference at all (ADR-004) — its copy is newly authored, minimal, and also flagged **v1.2-addendum-pending**.

- [ ] **Step 1: Write the shared `src/components/chrome/PageStub.tsx`**

```tsx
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
```

- [ ] **Step 2: Replace `src/app/page.tsx` (Home, `/`) — copy.md §1**

```tsx
// src/app/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Nexsonium — The element of autonomous operations",
};

export default function HomePage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="ENTERPRISE AI AGENTS"
      h1={
        <>
          The element of <em className="italic">autonomous</em> operations.
        </>
      }
      sub="Nexsonium agents run enterprise workflows end-to-end — planned, executed, and audited across 200+ systems. In production at 47 of the world’s largest operators."
      phaseNote="Phases 03–05 build the full hero, scroll film, and proof sections."
    />
  );
}
```

- [ ] **Step 3: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

**Curly-quote discipline (applies to every route file in this task):** every apostrophe/quote in copy below is already written as the curly Unicode character (`’` U+2019 for apostrophes, `“ ”` for quotes) — never the straight ASCII `'`/`"` — matching copy.md's own typographic law (§CHANGELOG v1.0→v1.1 item 6). `check-content.mjs` (phase-10) fails CI on any straight mark. When authoring, copy this plan's characters directly rather than retyping, so an editor's autocorrect can't silently swap them back to straight marks.

- [ ] **Step 4: `src/app/platform/page.tsx` — copy.md §2**

```tsx
// src/app/platform/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Platform — Nexsonium",
};

export default function PlatformPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="THE PLATFORM"
      h1={
        <>
          One platform, from plan to <em className="italic">proof</em>.
        </>
      }
      sub="Nexsonium is a single control plane for autonomous operations — the same agents plan, reason, act, and produce audit-ready evidence across every system you run."
      phaseNote="Phase 06 builds the full Platform experience — anatomy strip, capabilities, ScenarioDemo, integrations grid, architecture schematic."
    />
  );
}
```

- [ ] **Step 5: `src/app/solutions/page.tsx` — Solutions index (ADR-004: baseline-exempt, no export reference; copy newly authored, v1.2-addendum-pending)**

```tsx
// src/app/solutions/page.tsx
//
// ADR-004 (design/decisions/ADR-004-solutions-index-baseline-exempt.md):
// this index has no export baseline — it did not exist as a standalone
// page in the locked export (only the per-function Solutions template
// did). Copy below is newly authored, minimal, and names only the five
// real function categories (no invented metrics) — flagged
// v1.2-addendum-pending until it is promoted into design/copy.md.
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Solutions — Nexsonium",
};

export default function SolutionsIndexPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="SOLUTIONS"
      h1="Five functions of the element."
      sub="Finance, healthcare, energy, logistics, insurance — the same element, industry by industry. (v1.2-addendum-pending — copy newly authored per ADR-004; no export baseline exists for this index.)"
      links={[
        { label: "Finance Operations", href: "/solutions/finance" },
        { label: "Healthcare Operations", href: "/solutions/healthcare" },
        { label: "Energy & Industrial", href: "/solutions/energy" },
        { label: "Logistics & Supply Chain", href: "/solutions/logistics" },
        { label: "Insurance", href: "/solutions/insurance" },
      ]}
      phaseNote="Phase 08 builds the full Solutions index (5-function overview linking to each slug, header pattern from the solutions template). Boss reviews its 1440px/375px screenshots directly, per ADR-004."
    />
  );
}
```

- [ ] **Step 6: `src/app/solutions/[slug]/page.tsx` — copy.md §3.1–§3.5, 5 static params**

```tsx
// src/app/solutions/[slug]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/chrome/PageStub";

// Locked slugs — design/linkmap.md rows 4–8.
const SOLUTIONS = {
  finance: {
    eyebrow: "FINANCE OPERATIONS",
    h1: "Close the books while you sleep.",
    sub: "Nx runs reconciliation, three-way matching, and close orchestration across your ERP stack — 4.2 days cut from the average close.",
  },
  healthcare: {
    eyebrow: "HEALTHCARE OPERATIONS",
    h1: "Paperwork ends. Care continues.",
    sub: "Prior authorization, claims triage, and revenue-cycle work — executed inside Epic and your payer portals, with a clinician gate on every clinical judgment.",
  },
  energy: {
    eyebrow: "ENERGY & INDUSTRIAL",
    h1: "Heavy industry, light paperwork.",
    sub: "Field-ticket validation, regulatory filings, and maintenance scheduling across SAP, Maximo, and 40+ regulatory portals.",
  },
  logistics: {
    eyebrow: "LOGISTICS & SUPPLY CHAIN",
    h1: "Every shipment answers for itself.",
    sub: "Exception management, rebooking, and freight audit across your TMS, carriers, and customs brokers — 24/7, in 31 countries.",
  },
  insurance: {
    eyebrow: "INSURANCE",
    h1: "Underwrite the risk, not the routing.",
    sub: "Claims triage, policy servicing, and reinsurance reporting inside Guidewire and your broker channels — with an adjuster gate on every payout.",
  },
} as const satisfies Record<
  string,
  { eyebrow: string; h1: string; sub: string }
>;

type SolutionSlug = keyof typeof SOLUTIONS;

// No other slug is ever valid — a request for an unknown slug 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(SOLUTIONS) as SolutionSlug[]).map((slug) => ({ slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const entry = SOLUTIONS[params.slug as SolutionSlug];
  return { title: entry ? `${entry.h1} — Nexsonium` : "Nexsonium" };
}

export default function SolutionPage({
  params,
}: {
  params: { slug: string };
}) {
  const entry = SOLUTIONS[params.slug as SolutionSlug];
  if (!entry) notFound();

  return (
    <PageStub
      eyebrow={entry.eyebrow}
      h1={entry.h1}
      sub={entry.sub}
      phaseNote="Phase 08 builds the full Solution detail page (pillars, proof metric, CTA — switcher-as-links per believability-audit-v2 P0-3)."
    />
  );
}
```

- [ ] **Step 7: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 8: `src/app/customers/page.tsx` — Customers index (real export copy, `export/Nexsonium - Customers.html`; not yet in copy.md — v1.2-addendum-pending)**

```tsx
// src/app/customers/page.tsx
//
// Copy sourced verbatim from the locked export's real Customers index
// (export/Nexsonium - Customers.html, grepped 2026-07-09) — this page DOES
// have an export baseline (unlike /solutions), it just hasn't been
// promoted into design/copy.md yet. Numbers 47 and 31 are both already in
// the NUMBERS LEDGER (hero-only "47", "31" countries) — no new numbers
// introduced. Flagged v1.2-addendum-pending per standing policy.
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Customers — Nexsonium",
};

export default function CustomersIndexPage() {
  return (
    <PageStub
      index="01"
      eyebrow="CUSTOMERS"
      h1={
        <>
          In production, not in <em className="italic">pilot</em>.
        </>
      }
      sub="47 of the world’s largest operators run Nexsonium agents against real workflows, real systems, real audits — 31 countries, zero sandboxes. (v1.2-addendum-pending — sourced from export/Nexsonium - Customers.html.)"
      links={[
        { label: "Castellan Energy", href: "/customers/castellan-energy" },
        { label: "Marren Health", href: "/customers/marren-health" },
        { label: "Arclight Logistics", href: "/customers/arclight-logistics" },
      ]}
      phaseNote="Phase 08 builds the full Customers index (filterable case-study grid, believability-audit-v2 P0-2 fix applied)."
    />
  );
}
```

- [ ] **Step 9: `src/app/customers/[slug]/page.tsx` — copy.md §4.1–§4.3, 3 static params**

```tsx
// src/app/customers/[slug]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/chrome/PageStub";

// Locked slugs — design/linkmap.md rows 10–12.
const CASE_STUDIES = {
  "castellan-energy": {
    eyebrow: "CASTELLAN ENERGY · FINANCE",
    h1: "Eleven days to six hours.",
    sub: "How a $6B energy operator rebuilt invoice-to-pay around supervised agents — and recovered $14.2M in year one.",
  },
  "marren-health": {
    eyebrow: "MARREN HEALTH · HEALTHCARE",
    h1: "The backlog that vanished.",
    sub: "A 14-hospital system cleared a 9-week prior-authorization backlog in 11 days — with a clinician approving every clinical call.",
  },
  "arclight-logistics": {
    eyebrow: "ARCLIGHT LOGISTICS · SUPPLY CHAIN",
    h1: "Exceptions in twenty-two minutes.",
    sub: "A global 3PL turned shipment exceptions from a night-shift war room into a supervised, self-resolving system.",
  },
} as const satisfies Record<
  string,
  { eyebrow: string; h1: string; sub: string }
>;

type CaseStudySlug = keyof typeof CASE_STUDIES;

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(CASE_STUDIES) as CaseStudySlug[]).map((slug) => ({ slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const entry = CASE_STUDIES[params.slug as CaseStudySlug];
  return { title: entry ? `${entry.h1} — Nexsonium` : "Nexsonium" };
}

export default function CaseStudyPage({
  params,
}: {
  params: { slug: string };
}) {
  const entry = CASE_STUDIES[params.slug as CaseStudySlug];
  if (!entry) notFound();

  return (
    <PageStub
      eyebrow={entry.eyebrow}
      h1={entry.h1}
      sub={entry.sub}
      phaseNote="Phase 08 builds the full case-study page (magazine layout, count-up metrics, quote, situation/run/numbers sections)."
    />
  );
}
```

- [ ] **Step 10: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 11: `src/app/pricing/page.tsx` — copy.md §5**

```tsx
// src/app/pricing/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Pricing — Nexsonium",
};

export default function PricingPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="PRICING"
      h1="Priced on work, not seats."
      sub="You pay for completed workflow runs — verified, audited, and correct. Pilots start in 30 days."
      phaseNote="Phase 07 builds the full Pricing page (Element/Compound/Reactor tier cards, believability-audit-v2 P0-1 fix, spring FAQ accordion)."
    />
  );
}
```

- [ ] **Step 12: `src/app/company/page.tsx` — copy.md §6**

```tsx
// src/app/company/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Company — Nexsonium",
};

export default function CompanyPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="COMPANY"
      h1="Operations is a solved problem. Almost."
      phaseNote="Phase 09 builds the full Company manifesto (copy.md §6 body, sign-off: NEXSONIUM PRIVATE LIMITED · EST. 2022)."
    />
  );
}
```

- [ ] **Step 13: `src/app/security/page.tsx` — copy.md §8**

```tsx
// src/app/security/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Security — Nexsonium",
};

export default function SecurityPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="SECURITY"
      h1="Trust is an evidence problem."
      sub="We don’t ask you to trust agents. We give you the ledger that makes trust unnecessary."
      phaseNote="Phase 09 builds the full Security page (deployment, evidence ledger, access & approval, model isolation, certifications, disclosure)."
    />
  );
}
```

- [ ] **Step 14: `src/app/demo/page.tsx` — copy.md §7**

```tsx
// src/app/demo/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Request a Demo — Nexsonium",
};

export default function DemoPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="REQUEST A DEMO"
      h1="Bring one workflow. We’ll run it live."
      sub="Thirty minutes, your systems, a real task. You’ll watch Nx plan it, execute it, and hand you the evidence trail."
      phaseNote="Phase 07 builds the full 3-step animated Demo form, wired to a live Supabase insert."
    />
  );
}
```

- [ ] **Step 15: Typecheck**

```powershell
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 16: `src/app/blog/page.tsx` — Blog index (real export copy, `export/Nexsonium - Blog.html`; not yet in copy.md — v1.2-addendum-pending)**

```tsx
// src/app/blog/page.tsx
//
// Copy sourced verbatim from the locked export's real Blog index
// (export/Nexsonium - Blog.html, grepped 2026-07-09) — flagged
// v1.2-addendum-pending per standing policy. Its sub line already matches
// copy.md §10 Microcopy's newsletter line almost exactly ("One essay a
// month. No product spam"), so no new claim is introduced.
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Blog — Nexsonium",
};

export default function BlogIndexPage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="JOURNAL"
      h1="Notes on autonomous operations."
      sub="One essay a month. No product spam — the thinking behind how we build. (v1.2-addendum-pending — sourced from export/Nexsonium - Blog.html.)"
      links={[
        { label: "The audit is the product.", href: "/blog/the-audit-is-the-product" },
        { label: "Why we bill on runs, not seats.", href: "/blog/why-we-bill-on-runs-not-seats" },
        { label: "The 60% ceiling.", href: "/blog/the-60-ceiling" },
      ]}
      phaseNote="Phase 09 builds the full Blog index (post list)."
    />
  );
}
```

- [ ] **Step 17: `src/app/blog/[slug]/page.tsx` — copy.md §9, 3 static params, LOCKED slugs**

```tsx
// src/app/blog/[slug]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/chrome/PageStub";

// Locked slugs — design/linkmap.md rows 18–20. Kebab-cased from copy.md §9
// titles per the linkmap's slug-derivation note.
const POSTS = {
  "the-audit-is-the-product": {
    h1: "The audit is the product.",
    sub: "Everyone demos the agent doing the work. Nobody demos the agent explaining the work to a regulator, eleven months later, under oath. Here’s why we built the ledger before we built the agent — and why every autonomy vendor will eventually copy the order of operations.",
  },
  "why-we-bill-on-runs-not-seats": {
    h1: "Why we bill on runs, not seats.",
    sub: "Seat pricing made sense when software was a tool a person used. An agent isn’t a tool; it’s headcount that happens to be software. Billing it like Photoshop produces incentives everyone regrets. A short essay on pricing work.",
  },
  "the-60-ceiling": {
    h1: "The 60% ceiling.",
    sub: "Every RPA program hits the same wall: the last 40% of cases carry judgment, and scripts don’t judge. Three case patterns from customers who broke the ceiling — and what “judgment with a gate” looks like in production numbers.",
  },
} as const satisfies Record<string, { h1: string; sub: string }>;

type PostSlug = keyof typeof POSTS;

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(POSTS) as PostSlug[]).map((slug) => ({ slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const entry = POSTS[params.slug as PostSlug];
  return { title: entry ? `${entry.h1} — Nexsonium Journal` : "Nexsonium" };
}

export default function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const entry = POSTS[params.slug as PostSlug];
  if (!entry) notFound();

  return (
    <PageStub
      index="Nx"
      eyebrow="JOURNAL"
      h1={entry.h1}
      sub={entry.sub}
      phaseNote="Phase 09 renders the full essay body from design/copy-v1.2-addendum.md §2 (extracted verbatim from export/Nexsonium - Blog Post.html)."
    />
  );
}
```

- [ ] **Step 18: `src/app/legal/[doc]/page.tsx` — 3 static params, LOCKED slugs**

```tsx
// src/app/legal/[doc]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageStub } from "@/components/chrome/PageStub";
import { ENTITY } from "@/data/site";

// Locked slugs — design/linkmap.md rows 21–23. Titles are structural
// document names, not marketing copy — no v1.2-addendum-pending flag
// needed; the FULL bodies come from design/copy-v1.2-addendum.md §1 in
// phase-09 (extracted verbatim from export/Nexsonium - Legal.html).
const LEGAL_DOCS = {
  privacy: { h1: "Privacy Policy" },
  terms: { h1: "Terms of Service" },
  dpa: { h1: "Data Processing Agreement" },
} as const satisfies Record<string, { h1: string }>;

type LegalSlug = keyof typeof LEGAL_DOCS;

export const dynamicParams = false;

export function generateStaticParams() {
  return (Object.keys(LEGAL_DOCS) as LegalSlug[]).map((doc) => ({ doc }));
}

export function generateMetadata({
  params,
}: {
  params: { doc: string };
}): Metadata {
  const entry = LEGAL_DOCS[params.doc as LegalSlug];
  return { title: entry ? `${entry.h1} — Nexsonium` : "Nexsonium" };
}

export default function LegalDocPage({
  params,
}: {
  params: { doc: string };
}) {
  const entry = LEGAL_DOCS[params.doc as LegalSlug];
  if (!entry) notFound();

  return (
    <PageStub
      index="Nx"
      eyebrow="LEGAL"
      h1={entry.h1}
      sub={`${ENTITY.name} — full legal text below.`}
      phaseNote="Phase 09 renders the full body from design/copy-v1.2-addendum.md §1 (extracted verbatim), prefixed with the entity block (registered office + CIN)."
    />
  );
}
```

- [ ] **Step 19: `src/app/not-found.tsx` — copy.md §10 "404" (final copy already, not a placeholder)**

```tsx
// src/app/not-found.tsx
//
// copy.md §10 "404" — final copy already, not a phase-deferred placeholder.
// Nav + Footer render globally from layout.tsx, so this route automatically
// satisfies believability-audit-v2 P0-4 (full nav parity on 404 — Security
// included — not a stripped-down nav). LostAgentDot (the canvas decoration)
// ships in phase-09; this page keeps the calm mono caption + a working
// "back to home" link so the route never dead-ends. Deliberately does NOT
// use PageStub — 404 needs a centered, single-column layout, not PageStub's
// left-aligned hero framing.

import type { Metadata } from "next";
import Link from "next/link";
import { AtmosphereGlow } from "@/components/chrome/AtmosphereGlow";

export const metadata: Metadata = {
  title: "Undiscovered element — Nexsonium",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-8 py-24">
      <AtmosphereGlow variant="cool" className="absolute inset-0" />
      <div className="relative flex max-w-[560px] flex-col items-center gap-6 text-center">
        <p className="mono-label text-paper-faint">ERROR 404 · UNCHARTED</p>
        <h1 className="font-serif text-display">Undiscovered element.</h1>
        <p className="measure text-body-lg text-paper-dim">
          This page isn’t on the table. The navigation above is — or start from the beginning.
        </p>
        <Link
          href="/"
          className="mono-label mt-4 rounded-[2px] border border-hairline px-[22px] py-[11px] text-paper transition-colors duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-hairline-active"
        >
          BACK TO HOME
        </Link>
      </div>
    </main>
  );
}
```

- [ ] **Step 20: Final typecheck + build for the whole task**

```powershell
npx tsc --noEmit
npm run build
```

Expected: both clean. `npm run build`'s route table should list all 14 files, with `/solutions/[slug]`, `/customers/[slug]`, `/blog/[slug]`, `/legal/[doc]` each reporting their static param count (5, 3, 3, 3 respectively) — confirming 24 total rendered routes (23 content + `/_not-found`).

---

### Task 9: `scripts/crawl-links.mjs` — the phase gate

**Files:**
- Create: `scripts/crawl-links.mjs`
- Modify: `package.json` (add the `crawl` script)

Builds, starts a production server, BFS-crawls every internal link reachable from `/`, asserts every response is 200, separately probes an unknown URL for a real 404, prints the full route list, and fails (exit 1) on any dead link or a route-count mismatch against the 24 locked in `design/linkmap.md`.

- [ ] **Step 1: Write `scripts/crawl-links.mjs`**

```js
// scripts/crawl-links.mjs
// Phase-02 gate (and re-run at phase-10 covering the completed site):
// `next build` -> `next start` -> BFS-crawl every internal <a href> from
// `/`, assert every response is 200, separately probe an unknown route for
// a real 404, print the full route list, and FAIL (exit 1) if any link is
// dead or the total route count != 24 (design/linkmap.md).
//
// Run:  npm run crawl

import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const PORT = 4310;
const ORIGIN = `http://localhost:${PORT}`;
const EXPECTED_ROUTE_COUNT = 24; // 23 content routes + 404, design/linkmap.md
const HREF_RE = /<a\s+[^>]*?href="([^"]+)"/gi;

function isInternal(href) {
  if (!href) return false;
  if (href.startsWith("#")) return false;
  if (href.startsWith("mailto:") || href.startsWith("tel:")) return false;
  if (/^https?:\/\//i.test(href) && !href.startsWith(ORIGIN)) return false;
  return true;
}

function normalize(href) {
  const withoutOrigin = href.startsWith(ORIGIN) ? href.slice(ORIGIN.length) : href;
  const withoutHash = withoutOrigin.split("#")[0];
  const withoutQuery = withoutHash.split("?")[0];
  if (withoutQuery === "") return "/";
  return withoutQuery.length > 1 && withoutQuery.endsWith("/")
    ? withoutQuery.slice(0, -1)
    : withoutQuery;
}

async function waitForServer(maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(ORIGIN + "/");
      if (res.ok || res.status === 404) return true;
    } catch {
      // server not up yet — keep polling
    }
    await sleep(1000);
  }
  throw new Error(`Server did not become ready on ${ORIGIN} within ${maxAttempts}s`);
}

async function crawlSite() {
  const visited = new Set();
  const queue = ["/"];
  const failures = [];

  while (queue.length > 0) {
    const path = queue.shift();
    if (visited.has(path)) continue;
    visited.add(path);

    let res;
    try {
      res = await fetch(ORIGIN + path);
    } catch (err) {
      failures.push(`${path} :: fetch threw ${err}`);
      continue;
    }

    if (res.status !== 200) {
      failures.push(`${path} :: HTTP ${res.status}`);
      continue;
    }

    const html = await res.text();
    let match;
    while ((match = HREF_RE.exec(html)) !== null) {
      const raw = match[1];
      if (!isInternal(raw)) continue;
      const asAbsolute = raw.startsWith("/") || raw.startsWith("http") ? raw : `/${raw}`;
      const next = normalize(asAbsolute);
      if (!visited.has(next) && !queue.includes(next)) {
        queue.push(next);
      }
    }
  }

  return { visited, failures };
}

async function check404() {
  const res = await fetch(ORIGIN + "/this-route-does-not-exist-nx-404-probe");
  return res.status === 404;
}

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true });
    child.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`)),
    );
  });
}

async function main() {
  console.log("crawl-links: building...");
  await run("npm", ["run", "build"]);

  console.log("crawl-links: starting production server on", ORIGIN);
  const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    stdio: "inherit",
    shell: true,
  });

  try {
    await waitForServer();

    const { visited, failures } = await crawlSite();
    const has404 = await check404();

    const sortedRoutes = [...visited].sort();
    console.log("\nCrawled routes:");
    for (const route of sortedRoutes) console.log("  " + route);

    const totalRoutes = sortedRoutes.length + (has404 ? 1 : 0);
    console.log(
      `\n${sortedRoutes.length} crawled + ${has404 ? 1 : 0} (404 probe) = ${totalRoutes} total`,
    );

    if (failures.length > 0) {
      console.error("\nDEAD LINKS FOUND:");
      for (const f of failures) console.error("  - " + f);
    }

    if (!has404) {
      failures.push("404 probe :: unknown route did not return HTTP 404");
    }

    if (totalRoutes !== EXPECTED_ROUTE_COUNT) {
      failures.push(
        `route count mismatch :: got ${totalRoutes}, expected ${EXPECTED_ROUTE_COUNT}`,
      );
    }

    if (failures.length > 0) {
      console.error(`\nFAIL — ${failures.length} issue(s). See above.`);
      process.exitCode = 1;
    } else {
      console.log(
        `\nPASS — zero dead links, ${totalRoutes}/${EXPECTED_ROUTE_COUNT} routes verified.`,
      );
    }
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
```

- [ ] **Step 2: Add the `crawl` script to `package.json`**

Add this entry to the `"scripts"` object (alongside `dev`/`build`/`start`/`lint`/`typecheck`/`extract`/`extract:bodies` from phase-00):

```json
    "crawl": "node scripts/crawl-links.mjs"
```

- [ ] **Step 3: Run the gate**

```powershell
npm run crawl
```

Expected: build succeeds, server starts on port 4310, then:
```
Crawled routes:
  /
  /blog
  /blog/the-audit-is-the-product
  /blog/the-60-ceiling
  /blog/why-we-bill-on-runs-not-seats
  /company
  /customers
  /customers/arclight-logistics
  /customers/castellan-energy
  /customers/marren-health
  /demo
  /legal/dpa
  /legal/privacy
  /legal/terms
  /platform
  /pricing
  /security
  /solutions
  /solutions/energy
  /solutions/finance
  /solutions/healthcare
  /solutions/insurance
  /solutions/logistics

23 crawled + 1 (404 probe) = 24 total

PASS — zero dead links, 24/24 routes verified.
```
Exit code 0. **STOP condition:** if any route is missing from the crawled list (most likely cause: a Nav/Footer `href` in `data/site.ts` doesn't match a route file — e.g. a typo'd slug), or the total isn't 24, or any dead link is printed — **do not proceed to Task 10.** Fix the mismatched href/route and re-run until it passes clean. This is the exact gate the master plan requires to hold from phase-02 onward, not just at phase-10.

---

### Task 10: STOP — boss review + git commit (workers NEVER run git)

**Files:** none — this is the boss gate.

- [ ] **Worker STOPs here** and reports to the boss: full `npm run build` output, the `npm run crawl` PASS output (route list + `24/24`), and a list of every `v1.2-addendum-pending` flag left in the copy (currently three: `/solutions` index, `/customers` index, `/blog` index) so the boss can track them into phase-00's addendum follow-up.

- [ ] **BOSS** reviews the full phase-02 diff against this plan: `src/data/site.ts` (nav order, footer columns incl. the added Blog entry, entity block), `src/components/chrome/{NxTile,Nav,Footer,PageStub}.tsx`, `src/app/template.tsx`, `src/components/systems/LivingTicker/{TickerProvider,NavTicker}.tsx`, `src/data/ticker-events.ts`, `src/app/layout.tsx`, all 14 route files, `scripts/crawl-links.mjs`, and the `package.json` `crawl` script.

- [ ] **BOSS** verifies the exit criteria one more time:

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
npm run lint
npm run build
npm run crawl
```

Expected: all four green, and `crawl` prints `PASS — zero dead links, 24/24 routes verified.`

- [ ] **BOSS** commits (the ONLY git commit in this phase):

```powershell
git add src/data/site.ts src/data/ticker-events.ts src/components/chrome src/components/systems src/app scripts/crawl-links.mjs package.json package-lock.json
git status   # sanity: confirm nothing under node_modules/.next is staged
git commit -m "phase-02: chrome skeletons (Nav, Footer, NxTile, PageTransition, LivingTicker) + all 24 route stubs, crawl-links gate green"
```

## Exit criteria (all must hold before phase-03)

- `next build` green; `npx tsc --noEmit` and `npm run lint` clean.
- `npm run crawl` passes: zero dead links, exactly 24 routes verified (23 content + 404 probe).
- Every nav/footer label in `src/data/site.ts` resolves to a real route file, matching `design/linkmap.md`'s locked slugs exactly (including the three blog slugs and three case-study slugs).
- `Nav` condenses on scroll via `data-scrolled` with zero React re-renders per scroll tick; text links hidden below 720px; current-page link renders plain paper text, never aurum.
- `Footer` carries no office clocks (ADR-003) and reuses the Home Trust badges verbatim for its compliance line.
- `template.tsx` fades the film-cut overlay out on every route mount; 200ms opacity-only under reduced motion.
- `TickerProvider` runs one interval, pauses on `visibilitychange`; `NavTicker` shows the LIVE dot + rolling copy.md §1 sample events.
- All three `v1.2-addendum-pending` flags (`/solutions`, `/customers`, `/blog` indexes) are visible in the rendered copy for the boss to track.
- Phase committed by the boss.

