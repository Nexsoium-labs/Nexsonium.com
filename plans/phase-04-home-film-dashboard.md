# Phase 04 — Home: Scroll-Film + Dashboard-in-Glass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Labour = Opus 4.8 (high blast radius: Lenis+ScrollTrigger pinning, CSS-3D composite). Boss (Fable) reviews every diff and makes ALL git commits.

**Goal:** Build the Home page's two cinematic upgrade systems — a pinned, scroll-scrubbed 4-chapter "how a task runs" film (`ScrollFilm`) and a DOM-composite product-in-glass live ledger (`DashboardInGlass`) — and wire both into `src/app/page.tsx` below the hero, at 60fps desktop with zero pin-CLS and a calm mobile no-pin fallback.

**Architecture:** GSAP is confined to a single module (`scroll-film-gsap.ts`) imported ONLY by `ScrollFilm.tsx`, which is itself `next/dynamic({ ssr:false })` — so gsap lands only in the ScrollFilm async chunk and never in the shared/first-load bundle (ADR-002). Lenis runs globally on its own rAF (phase-01); the film chunk subscribes `lenis.on('scroll', ScrollTrigger.update)`, refreshes on mount + `document.fonts.ready`, and tears down its own triggers on unmount. The film pins a pre-sized `min-height:400vh` wrapper with `pinSpacing:false` so no pin-spacer is injected (risk 8 / zero CLS). Below 768px the film degrades to stacked reveals (no pin); reduced-motion renders a static 4-panel grid. `DashboardInGlass` uses NO gsap — pure Framer Motion (`useScroll`/`useTransform`/`useSpring` for the perspective ease, `useInView` to pause all timers off-screen, `useAnimate` for the scripted cursor).

**Tech Stack:** Next.js 15 App Router · TS strict · Tailwind v4 (`@theme` tokens from phase-01) · `motion` (Framer Motion, `motion/react`) · GSAP + ScrollTrigger (ScrollFilm chunk only) · Lenis (global, phase-01). Token values are quoted verbatim from `design/tokens.md` v1.1 (Ink & Aurum). All rendered numbers are drawn only from `design/copy.md` §NUMBERS LEDGER or are verbatim `copy.md` strings.

---

## Integration contract — symbols consumed from phases 00–03

Phase-04 depends on these upstream exports. If an upstream phase named a symbol differently, reconcile the import at execution — these are the only integration points.

- **`@/lib/motion/lenis`** (phase-01) — a `LenisProvider` already mounted at the app root, and a `useLenis(): Lenis | null` hook returning the singleton Lenis instance. Phase-01 created Lenis with `autoRaf: true` (Lenis owns its rAF; phase-04 never calls `lenis.raf`) and default **window** scrolling (no custom wrapper element → no `scrollerProxy` needed). If phase-01 wrapped content in a scroll container, see the contingency note in Task 1.
- **Root `<MotionConfig reducedMotion="user">`** (phase-01) is in place, so `useReducedMotion()` from `motion/react` reflects the user's OS setting everywhere in this phase.
- **`@/` path alias** = `src/` (phase-00 `tsconfig.json`).
- **Design tokens as Tailwind v4 `@theme` CSS vars** (phase-01): `--color-ink-0 #070709`, `--color-ink-1 #0C0C10`, `--color-ink-2 #131318`, `--color-paper #E9E4D8`, `--color-paper-dim #8D8A80`, `--color-paper-faint #56544D`, `--color-aurum #C9A961`, `--color-signal #46C288`, `--color-hairline rgba(232,226,214,0.08)`, `--color-hairline-strong rgba(232,226,214,0.14)`. This phase uses explicit rgba/hex literals inline (matching the export) so it is robust even if the `@theme` var names differ; swap to the vars if you prefer.
- **Dependencies present** (phase-00/01): `gsap`, `lenis`, `motion`. Verify with `npm ls gsap lenis motion` before starting.

This phase does **not** reuse phase-01's `<CountUp>`/`<DrawSVG>`/`<Reveal>` primitives — it inlines equivalents (a local `MetricCell` count-up and `motion.path` path-draws) so the two systems are fully self-contained and cannot break on a primitive-API mismatch. The inlined count-up mirrors the phase-01 spec (1400ms, quartic-out, `tabular-nums`, CLS-safe).

## Design decisions locked for this phase

- **Chapter mapping.** The four chapters are the Home §1 "Four properties of the element" — **01 ORCHESTRATE · 02 REASON · 03 ACT · 04 AUDIT** — dramatized as one task (AGENT NX-114, Q2 financial close) moving through all four stages. Bodies are the exact `copy.md` §1 Section-01 lines (verbatim). This keeps Home copy on Home and reconciles the "task card → thread → execution → verified/report" narrative with the property labels. (The spec's alternative "INTAKE/EXECUTE/VERIFY/REPORT" is a superset of this lifecycle; ORCHESTRATE/REASON/ACT/AUDIT is chosen for copy fidelity.)
- **Engine split (ADR-002 discipline).** GSAP owns pin + scrub + snap + chapter crossfade (`autoAlpha`/`yPercent` only) and emits a **discrete** active-index (≤3 changes per pass). Framer Motion owns the per-chapter signal-green path draw (`motion.path` `pathLength`, keyed off the discrete `active` boolean — NOT scroll-linked, so it never competes with the pin) and everything in the dashboard. No FM scroll-linked animation ever runs on the pinned element.
- **Accent discipline (tokens §1, §8).** ScrollFilm: exactly ONE aurum mark per viewport (the section eyebrow index `01`); **signal green** only on genuinely live elements (the drawing thread path, the agent node dots, the verified `✓`). DashboardInGlass: NO aurum at rest (signal is its accent — the live ticker dot + the approved `✓`); aurum appears only on `:focus-visible` rings (phase-01 global). Everything else is monochrome ink/paper.
- **Baseline-exempt.** Neither system exists in `export/Nexsonium - Home.html` (grep confirmed: no `perspective`/`rotateY`/dashboard markup; the "Four properties" block is a static card grid). Like `/solutions` (ADR-004), both are net-new — verified against tokens + copy + boss screenshot review, not an export baseline. Record this in the phase-04 fidelity checklist.
- **Numbers used (all ledger-safe):** `40`-step close, `200+` connectors, `2,341` invoices / `3.1S` / `4.2S` / `2.4S` / `14` shipments (verbatim ticker strings, copy.md §1), `$50K` gate, `0` exceptions, `418,000` events/hr, `4.1B` steps, `99.99%` uptime, `99.7%` straight-through, `62%` cost reduction. Agent IDs `NX-114/067/231/019` are verbatim copy.md §1.

---

## Task 1: The isolated GSAP+Lenis wiring hook (`scroll-film-gsap.ts`)

**Files:**
- Create: `src/lib/motion/scroll-film-gsap.ts`

This is the ONLY module in the app that imports `gsap` (ADR-002). It is imported solely by `ScrollFilm.tsx` (Task 2), which is `next/dynamic({ ssr:false })` — so gsap is code-split into the ScrollFilm chunk and stays out of the shared bundle. Do not import this file anywhere else.

- [ ] **Step 1: Verify deps and gsap isolation baseline**

Run (from the repo root, PowerShell):
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm ls gsap lenis motion
```
Expected: `gsap`, `lenis`, `motion` all resolve to installed versions. If `gsap` is missing, `npm install gsap` (it will only enter the ScrollFilm chunk).

- [ ] **Step 2: Write the wiring + timeline hook**

Create `src/lib/motion/scroll-film-gsap.ts`:

```ts
// src/lib/motion/scroll-film-gsap.ts
// ADR-002: THE ONLY MODULE IN THE APP THAT IMPORTS gsap.
// Imported solely by src/components/systems/ScrollFilm.tsx (next/dynamic ssr:false),
// so gsap is code-split into the ScrollFilm async chunk and never ships in the
// shared / first-load bundle. Do NOT import this file from anywhere else.
"use client";

import { useLayoutEffect, useRef, type MutableRefObject, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "@/lib/motion/lenis"; // phase-01 context hook: () => Lenis | null

let registered = false;
function ensureRegistered() {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  // iOS Safari hardening (risk 1): do not thrash refresh when the address bar
  // shows/hides and only resizes height. Prevents pin jitter on iPad Safari.
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

export interface UseScrollFilmArgs {
  /** the pre-sized outer wrapper (min-height:400vh) that provides scroll length */
  rootRef: RefObject<HTMLDivElement | null>;
  /** the sticky, viewport-height stage that gets pinned in place */
  stageRef: RefObject<HTMLDivElement | null>;
  /** the chapter panels (index 0..N-1) that crossfade */
  chapterRefs: MutableRefObject<Array<HTMLDivElement | null>>;
  /** number of chapters (4) */
  chapterCount: number;
  /** false on mobile / reduced-motion → the hook is fully inert */
  enabled: boolean;
  /** fired ONLY when the active chapter index changes (≤ N-1 times per pass) */
  onActiveChange: (index: number) => void;
}

/**
 * Pins `stageRef`, scrubs a crossfade timeline across the chapter panels, snaps to
 * each chapter, and reports the active index via `onActiveChange`. Wires ScrollTrigger
 * to the global Lenis instance and refreshes on mount + fonts.ready. Tears down its own
 * triggers/tweens (and the Lenis subscription) on unmount — nothing global is touched.
 */
export function useScrollFilm({
  rootRef,
  stageRef,
  chapterRefs,
  chapterCount,
  enabled,
  onActiveChange,
}: UseScrollFilmArgs): void {
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const onActiveRef = useRef(onActiveChange);
  onActiveRef.current = onActiveChange;

  useLayoutEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    const stage = stageRef.current;
    const chapters = chapterRefs.current.slice(0, chapterCount).filter(Boolean) as HTMLDivElement[];
    if (!root || !stage || chapters.length < 2) return;

    ensureRegistered();

    const N = chapters.length;
    let lastIndex = -1;
    const reportIndex = (progress: number) => {
      const idx = Math.min(N - 1, Math.max(0, Math.round(progress * (N - 1))));
      if (idx !== lastIndex) {
        lastIndex = idx;
        onActiveRef.current(idx);
      }
    };

    // Keep ScrollTrigger in lockstep with Lenis' smooth scroll. Lenis runs its OWN
    // rAF (autoRaf:true, phase-01) — we neither start a rAF nor call lenis.raf here.
    // We only forward each Lenis scroll frame to ScrollTrigger.
    const lenisInstance = lenisRef.current;
    const onLenisScroll = () => ScrollTrigger.update();
    if (lenisInstance) lenisInstance.on("scroll", onLenisScroll);

    // Scoped context → ctx.revert() kills ONLY the triggers/tweens created here.
    const ctx = gsap.context(() => {
      gsap.set(chapters, { autoAlpha: 0, yPercent: 6 });
      gsap.set(chapters[0], { autoAlpha: 1, yPercent: 0 });
      reportIndex(0);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          pin: stage,
          pinSpacing: false, // wrapper is pre-sized 400vh → no pin-spacer injected → zero CLS (risk 8)
          scrub: 0.5,
          snap: {
            snapTo: 1 / (N - 1), // snaps to 0, 1/3, 2/3, 1
            duration: { min: 0.15, max: 0.4 },
            ease: "power2.inOut",
          },
          invalidateOnRefresh: true,
          onUpdate: (self) => reportIndex(self.progress),
          onRefresh: (self) => reportIndex(self.progress),
        },
      });

      // Crossfade chapter i-1 → i across each equal segment (transform + opacity only).
      for (let i = 1; i < N; i++) {
        tl.to(chapters[i - 1], { autoAlpha: 0, yPercent: -6, duration: 0.4 }, ">")
          .to(chapters[i], { autoAlpha: 1, yPercent: 0, duration: 0.4 }, "<");
      }
    }, root);

    // Refresh now, and again once webfonts settle — serif metrics shift the pin math.
    ScrollTrigger.refresh();
    let cancelled = false;
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      if (lenisInstance) lenisInstance.off("scroll", onLenisScroll);
      ctx.revert(); // kills THIS component's triggers + tweens only; leaves Lenis running
    };
  }, [enabled, rootRef, stageRef, chapterRefs, chapterCount]);
}
```

**Contingency (documented, only if phase-01 used a wrapper element for Lenis):** if `useLenis()`'s instance was created with `wrapper`/`content` options (not default window scrolling), add a `ScrollTrigger.scrollerProxy` block inside `ensureRegistered` pointing at that wrapper and set every trigger's `scroller` to it. With phase-01's documented `autoRaf` window setup, this is NOT needed.

- [ ] **Step 3: Typecheck the module**

Run:
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
```
Expected: no errors from `scroll-film-gsap.ts`. (`ScrollFilm.tsx` does not exist yet — resolve that in Task 2; do not fix by importing this file elsewhere.)

- [ ] **Step 4: Commit is deferred** — this module compiles but is not yet consumed. Boss commits after Task 2 wires it in (single reviewable unit). Do not commit standalone.

---

## Task 2: The pinned 4-chapter film (`ScrollFilm.tsx`)

**Files:**
- Create: `src/components/systems/ScrollFilm.tsx`
- Create: `src/components/systems/ScrollFilmMount.tsx` (client wrapper holding the `ssr:false` dynamic import — App Router forbids `ssr:false` in a Server Component)

`ScrollFilm.tsx` renders three modes off one dataset: **film** (≥768px, motion allowed — pinned scrub via Task 1), **stacked** (<768px — no pin, `whileInView` reveals), **static** (reduced-motion — a 4-panel grid, no animation). It imports Task 1's hook (which pulls in gsap); because the whole file is loaded via `ScrollFilmMount`'s dynamic `ssr:false` import, gsap is code-split here.

- [ ] **Step 1: Write the ScrollFilm component**

Create `src/components/systems/ScrollFilm.tsx`:

```tsx
// src/components/systems/ScrollFilm.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useScrollFilm } from "@/lib/motion/scroll-film-gsap";

// ── tokens (verbatim from design/tokens.md v1.1) ───────────────────────────────
const INK_0 = "#070709";
const PAPER = "#E9E4D8";
const PAPER_DIM = "#8D8A80";
const PAPER_FAINT = "#56544D";
const AURUM = "#C9A961";
const SIGNAL = "#46C288";
const HAIRLINE = "rgba(232,226,214,0.08)";
const HAIRLINE_STRONG = "rgba(232,226,214,0.14)";
const CARD_BG = "rgba(233,228,216,0.02)";
const EASE = [0.16, 1, 0.3, 1] as const;
const MONO = "'IBM Plex Mono', monospace";
const SERIF = "'Instrument Serif', serif";

// ── chapter data (labels + bodies verbatim from copy.md §1 Section-01) ─────────
type ChapterKind = "orchestrate" | "reason" | "act" | "audit";
interface Chapter {
  index: string;
  label: string;
  kind: ChapterKind;
  body: string;
  /** signal-green thread that draws when this chapter is active */
  threadPath: string;
  /** agent node dots (signal) revealed with the thread */
  nodes: Array<{ cx: number; cy: number }>;
  /** mono execution log lines (ledger-safe / verbatim strings only) */
  log: string[];
}

const CHAPTERS: Chapter[] = [
  {
    index: "01",
    label: "ORCHESTRATE",
    kind: "orchestrate",
    body:
      "Agents decompose work into verifiable steps — a 40-step financial close becomes a plan you can read before it runs.",
    threadPath: "M4 20 H22 M22 20 L42 8 M22 20 L42 20 M22 20 L42 32",
    nodes: [{ cx: 47, cy: 8 }, { cx: 47, cy: 20 }, { cx: 47, cy: 32 }],
    log: ["SCOPE CONFIRMED", "POLICY BOUND", "40 STEPS PLANNED"],
  },
  {
    index: "02",
    label: "REASON",
    kind: "reason",
    body:
      "Every action is grounded in your policies, data, and precedent. No step executes without a traceable rationale.",
    threadPath: "M10 20 H30 M30 9 H48 M30 20 H48 M30 31 H44",
    nodes: [{ cx: 10, cy: 20 }],
    log: ["CITATION ATTACHED", "PRECEDENT MATCHED", "RATIONALE LOGGED"],
  },
  {
    index: "03",
    label: "ACT",
    kind: "act",
    body:
      "Native execution across 200+ enterprise systems — ERP, CRM, EHR — with human approval gates where you set them.",
    threadPath: "M4 20 C16 20 20 8 32 8 M4 20 H32 M4 20 C16 20 20 32 32 32",
    nodes: [{ cx: 47, cy: 8 }, { cx: 47, cy: 20 }, { cx: 47, cy: 32 }],
    log: ["SAP S/4HANA · RECONCILED 2,341 INVOICES", "APPROVAL GATE · > $50K", "EXECUTED · 3.1S"],
  },
  {
    index: "04",
    label: "AUDIT",
    kind: "audit",
    body:
      "Every decision is replayable to the token. Evidence exports for regulators in one click.",
    threadPath: "M6 20 L16 30 L34 8",
    nodes: [],
    log: ["LEDGER SEALED", "0 EXCEPTIONS", "EVIDENCE EXPORTED"],
  },
];

// ── responsive gate (client-only; component is ssr:false so no hydration risk) ─
function useIsWide(query = "(min-width: 768px)"): boolean {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return wide;
}

// ── one chapter "scene" (task card + schematic + log + report) ─────────────────
function ChapterScene({
  chapter,
  draw,
}: {
  chapter: Chapter;
  /** how the signal path draws: "active" (film), "inview" (stacked), "static" (grid) */
  draw: "active" | "inview" | "static";
  active?: boolean;
}) {
  const isAudit = chapter.kind === "audit";
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 32, alignItems: "center" }}>
      {/* LEFT — task card + streaming log */}
      <div
        style={{
          padding: "28px 28px 32px",
          background: CARD_BG,
          border: `1px solid ${HAIRLINE}`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.2em", color: PAPER_DIM }}>
            AGENT NX-114
          </span>
          <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.2em", color: PAPER_FAINT }}>
            {chapter.index} · {chapter.label}
          </span>
        </div>
        <p style={{ margin: "0 0 24px", fontFamily: SERIF, fontSize: 26, lineHeight: 1.15, color: PAPER }}>
          Q2 financial close
        </p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
          {chapter.log.map((line, i) => {
            const isVerified = isAudit && i === chapter.log.length - 2; // "0 EXCEPTIONS" row gets ✓
            return (
              <li
                key={line}
                style={{
                  fontFamily: MONO,
                  fontSize: 12,
                  letterSpacing: "0.06em",
                  color: isVerified ? SIGNAL : PAPER_DIM,
                  display: "flex",
                  gap: 8,
                }}
              >
                <span style={{ color: isVerified ? SIGNAL : PAPER_FAINT }}>{isVerified ? "✓" : "›"}</span>
                {line}
              </li>
            );
          })}
        </ul>
      </div>

      {/* RIGHT — schematic with signal thread, OR report card for AUDIT */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 180 }}>
        {isAudit ? (
          <div
            style={{
              width: "100%",
              maxWidth: 320,
              padding: "24px 24px 28px",
              border: `1px solid ${HAIRLINE_STRONG}`,
              background: CARD_BG,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <span
                aria-hidden
                style={{
                  width: 22,
                  height: 22,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 2,
                  border: `1px solid ${SIGNAL}`,
                  color: SIGNAL,
                  fontSize: 13,
                }}
              >
                ✓
              </span>
              <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.2em", color: SIGNAL }}>
                VERIFIED
              </span>
            </div>
            <p style={{ margin: 0, fontFamily: MONO, fontSize: 12, lineHeight: 1.6, color: PAPER_DIM }}>
              EVIDENCE LEDGER · REPLAYABLE TO THE TOKEN
              <br />
              EXPORT READY · 0 EXCEPTIONS
            </p>
          </div>
        ) : (
          <ThreadSchematic chapter={chapter} draw={draw} />
        )}
      </div>
    </div>
  );
}

// ── the signal-green drawing path (FM pathLength; discrete active, never scroll-linked) ─
function ThreadSchematic({
  chapter,
  draw,
}: {
  chapter: Chapter;
  draw: "active" | "inview" | "static";
  active?: boolean;
}) {
  // For "active" mode, the parent re-renders with the `active` prop; we read it off
  // a data attribute set by ScrollFilm's activeIndex (see Step 1 render). For "inview"
  // we use whileInView; for "static" the path is fully drawn.
  const common = {
    fill: "none",
    stroke: SIGNAL,
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const transition = { duration: 0.8, ease: EASE };
  const drawn = { pathLength: 1, opacity: 1 };
  const undrawn = { pathLength: 0, opacity: 0.25 };

  return (
    <svg width="140" height="100" viewBox="0 0 56 40" aria-hidden style={{ overflow: "visible" }}>
      {/* faint monochrome guide rail underneath (never signal) */}
      <path d={chapter.threadPath} fill="none" stroke={HAIRLINE_STRONG} strokeWidth={1} />
      {draw === "static" ? (
        <path d={chapter.threadPath} {...common} />
      ) : draw === "inview" ? (
        <motion.path
          d={chapter.threadPath}
          {...common}
          initial={undrawn}
          whileInView={drawn}
          viewport={{ once: true, amount: 0.6 }}
          transition={transition}
        />
      ) : (
        <ActivePath d={chapter.threadPath} common={common} transition={transition} />
      )}
      {chapter.nodes.map((n, i) => (
        <circle key={i} cx={n.cx} cy={n.cy} r={2.5} fill={INK_0} stroke={SIGNAL} strokeWidth={1.25} />
      ))}
    </svg>
  );
}

// Reads the nearest [data-film-active] ancestor to know if its chapter is active.
function ActivePath({
  d,
  common,
  transition,
}: {
  d: string;
  common: Record<string, unknown>;
  transition: { duration: number; ease: readonly number[] };
}) {
  return (
    <motion.path
      d={d}
      {...common}
      variants={{ on: { pathLength: 1, opacity: 1 }, off: { pathLength: 0, opacity: 0.25 } }}
      transition={transition}
    />
  );
}

// ── the exported component ─────────────────────────────────────────────────────
export default function ScrollFilm() {
  const reduced = useReducedMotion();
  const isWide = useIsWide();
  const mode: "static" | "stacked" | "film" = reduced ? "static" : isWide ? "film" : "stacked";

  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useScrollFilm({
    rootRef,
    stageRef,
    chapterRefs,
    chapterCount: CHAPTERS.length,
    enabled: mode === "film",
    onActiveChange: setActiveIndex,
  });

  const Header = (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px" }}>
      <p style={{ margin: "0 0 20px", fontFamily: MONO, fontSize: 11, letterSpacing: "0.2em", color: PAPER_DIM }}>
        <span style={{ color: AURUM }}>01</span> — THE PLATFORM
      </p>
      <h2
        style={{
          margin: "0 0 8px",
          fontFamily: SERIF,
          fontWeight: 400,
          fontSize: "clamp(40px, 5vw, 64px)",
          lineHeight: 1.08,
          letterSpacing: "-0.015em",
          maxWidth: 640,
          color: PAPER,
          textWrap: "balance",
        }}
      >
        Four properties of the element.
      </h2>
      <p style={{ margin: 0, fontFamily: "'Instrument Sans', sans-serif", fontSize: 16, color: PAPER_DIM }}>
        How Nx runs a task — orchestrated, reasoned, executed, proven.
      </p>
    </div>
  );

  // progress rail 01–04 (mono; active in paper, rest paper-faint; no aurum, no signal)
  const Rail = (
    <div style={{ display: "flex", gap: 24, marginTop: 8 }}>
      {CHAPTERS.map((c, i) => (
        <span
          key={c.index}
          data-active={i === activeIndex ? "1" : "0"}
          style={{
            fontFamily: MONO,
            fontSize: 11,
            letterSpacing: "0.2em",
            color: i === activeIndex ? PAPER : PAPER_FAINT,
            borderTop: `1px solid ${i === activeIndex ? HAIRLINE_STRONG : HAIRLINE}`,
            paddingTop: 8,
            flex: "0 0 auto",
            transition: "color 300ms cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          {c.index} {c.label}
        </span>
      ))}
    </div>
  );

  // ── STATIC (reduced-motion): 4-panel grid, all visible, no motion ────────────
  if (mode === "static") {
    return (
      <section
        aria-label="How Nx runs a task"
        style={{ borderTop: `1px solid ${HAIRLINE}`, padding: "96px 0" }}
      >
        {Header}
        <div style={{ maxWidth: 1200, margin: "48px auto 0", padding: "0 32px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
            {CHAPTERS.map((c) => (
              <ChapterScene key={c.index} chapter={c} draw="static" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // ── STACKED (mobile <768px): no pin, whileInView reveals ─────────────────────
  if (mode === "stacked") {
    return (
      <section
        aria-label="How Nx runs a task"
        style={{ borderTop: `1px solid ${HAIRLINE}`, padding: "96px 0" }}
      >
        {Header}
        <div style={{ maxWidth: 1200, margin: "40px auto 0", padding: "0 32px", display: "grid", gap: 64 }}>
          {CHAPTERS.map((c) => (
            <motion.div
              key={c.index}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <ChapterScene chapter={c} draw="inview" />
            </motion.div>
          ))}
        </div>
      </section>
    );
  }

  // ── FILM (desktop ≥768px, motion allowed): pinned scrub ──────────────────────
  return (
    <section aria-label="How Nx runs a task" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
      {/* Pre-sized wrapper supplies the 400vh scroll length. pinSpacing:false means
          GSAP injects NO spacer → zero CLS (risk 8). */}
      <div ref={rootRef} style={{ position: "relative", minHeight: "400vh" }}>
        <div
          ref={stageRef}
          style={{
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            overflow: "hidden",
            background: INK_0,
          }}
        >
          <div style={{ paddingTop: 40 }}>{Header}</div>
          <div style={{ position: "relative", flex: 1, maxWidth: 1200, width: "100%", margin: "0 auto", padding: "0 32px" }}>
            {CHAPTERS.map((c, i) => (
              <motion.div
                key={c.index}
                ref={(el) => {
                  chapterRefs.current[i] = el;
                }}
                data-film-active={i === activeIndex ? "1" : "0"}
                initial="off"
                animate={i === activeIndex ? "on" : "off"}
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  willChange: "transform, opacity",
                }}
              >
                <div style={{ width: "100%" }}>
                  <ChapterScene chapter={c} draw="active" active={i === activeIndex} />
                </div>
              </motion.div>
            ))}
          </div>
          <div style={{ maxWidth: 1200, width: "100%", margin: "0 auto", padding: "24px 32px 40px" }}>{Rail}</div>
        </div>
      </div>
    </section>
  );
}
```

**Note on the film path draw:** each chapter `motion.div` sets `animate="on"|"off"` from `activeIndex`, and the inner `motion.path` (`ActivePath`) declares matching `on`/`off` variants — so the signal thread draws via FM `pathLength` exactly when its chapter becomes active. This is a **discrete** state change (≤3 per scrub pass), never a per-frame scroll binding, so it cannot desync the pin. Transform + opacity only → GPU-composited, 60fps-safe.

- [ ] **Step 2: Write the client mount wrapper (ssr:false lives here, not in page.tsx)**

Create `src/components/systems/ScrollFilmMount.tsx`:

```tsx
// src/components/systems/ScrollFilmMount.tsx
"use client";

import dynamic from "next/dynamic";

// ssr:false is only legal inside a Client Component in the App Router.
// The loading fallback reserves the SAME 400vh on desktop so the chunk mounting
// never shifts layout (belt-and-braces with pinSpacing:false → CLS ~0).
const ScrollFilm = dynamic(() => import("@/components/systems/ScrollFilm"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden
      style={{
        minHeight: "400vh",
        borderTop: "1px solid rgba(232,226,214,0.08)",
      }}
      className="max-md:!min-h-screen" // phones don't reserve 400vh (stacked mode is auto-height)
    />
  ),
});

export default function ScrollFilmMount() {
  return <ScrollFilm />;
}
```

- [ ] **Step 3: Typecheck**

Run:
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
```
Expected: clean. If `motion/react` types complain about `textWrap`, cast the offending style object `as React.CSSProperties` (already the inferred type) or add `// @ts-expect-error` only as a last resort — prefer a proper cast.

- [ ] **Step 4: Visual smoke via dev server (boss, Playwright MCP)**

Run `npm run dev`, navigate to `/` at 1440×900. Confirm: below the hero the film pins for ~4 viewport-heights, chapters crossfade 01→04, the signal thread draws when each chapter activates, the rail highlights the active chapter, exactly ONE aurum mark (the eyebrow `01`) is visible per viewport, and page content after the film is NOT overlapped (pin releases cleanly). Do NOT commit yet — commit is the combined Task-1+Task-2 unit after Step 5.

- [ ] **Step 5: Commit the film system (boss only)**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
git add src/lib/motion/scroll-film-gsap.ts src/components/systems/ScrollFilm.tsx src/components/systems/ScrollFilmMount.tsx
git commit -m "feat(home): pinned 4-chapter ScrollFilm with isolated gsap chunk (ADR-002)"
```
Commit message footer (append):
```
Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
```

---

## Task 3: The product-in-glass live ledger (`DashboardInGlass.tsx`)

**Files:**
- Create: `src/components/systems/DashboardInGlass.tsx`

A DOM composite (NOT WebGL) floating in a CSS-3D glass frame: `perspective:1200px` on the wrapper, `transform-style:preserve-3d` + `rotateY(-8deg) rotateX(4deg)` on the frame, layers offset in Z. Framer Motion only: `useScroll`/`useTransform`/`useSpring` ease the tilt toward flat as the section scrolls to center; a runs table streams new rows on the shared ticker cadence (3400ms); a scripted `useAnimate` cursor travels a waypoint path and clicks an approval gate (ripple → APPROVED); `MetricCell` count-ups fill on reveal. `useInView` pauses ALL timers off-screen. Reduced-motion → fully-filled static state, flat-ish static tilt, no cursor. NO gsap.

- [ ] **Step 1: Write the component**

Create `src/components/systems/DashboardInGlass.tsx`:

```tsx
// src/components/systems/DashboardInGlass.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useReducedMotion,
  useAnimate,
} from "motion/react";

// ── tokens (verbatim from design/tokens.md v1.1) ───────────────────────────────
const INK_0 = "#070709";
const INK_1 = "#0C0C10";
const INK_2 = "#131318";
const PAPER = "#E9E4D8";
const PAPER_DIM = "#8D8A80";
const PAPER_FAINT = "#56544D";
const SIGNAL = "#46C288";
const HAIRLINE = "rgba(232,226,214,0.08)";
const HAIRLINE_STRONG = "rgba(232,226,214,0.14)";
const CARD_BG = "rgba(233,228,216,0.02)";
const EASE = [0.16, 1, 0.3, 1] as const;
const MONO = "'IBM Plex Mono', monospace";
const SERIF = "'Instrument Serif', serif";
const TICKER_CADENCE_MS = 3400; // mirrors phase-03 LivingTicker (export comment: "every 3.4s")

// ── data (rows are VERBATIM copy.md §1 ticker events; metrics from NUMBERS LEDGER) ─
const RUN_ROWS = [
  "AGENT NX-114 · RECONCILED 2,341 INVOICES · SAP S/4HANA · 3.1S",
  "AGENT NX-067 · PRIOR-AUTH APPROVED · EPIC · 4.2S",
  "AGENT NX-231 · REBOOKED 14 SHIPMENTS · ORACLE TMS · 2.4S",
  "AGENT NX-019 · EVIDENCE EXPORTED · Q2 AUDIT · 0 EXCEPTIONS",
] as const;

interface Metric {
  value: number;
  decimals: number;
  suffix: string;
  label: string;
}
const METRICS: Metric[] = [
  { value: 4.1, decimals: 1, suffix: "B", label: "STEPS EXECUTED" },
  { value: 99.99, decimals: 2, suffix: "%", label: "UPTIME" },
  { value: 99.7, decimals: 1, suffix: "%", label: "STRAIGHT-THROUGH" },
  { value: 62, decimals: 0, suffix: "%", label: "COST REDUCTION" },
];

// ── count-up cell (mirrors phase-01 CountUp: 1400ms, quartic-out, tabular-nums) ─
function MetricCell({ metric, run }: { metric: Metric; run: boolean }) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? metric.value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(metric.value);
      return;
    }
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const DURATION = 1400;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const eased = 1 - Math.pow(1 - t, 4); // quartic-out
      setDisplay(metric.value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, reduced, metric.value]);

  const shown =
    display.toLocaleString("en-US", {
      minimumFractionDigits: metric.decimals,
      maximumFractionDigits: metric.decimals,
    }) + metric.suffix;

  return (
    <div style={{ padding: "18px 20px", borderRight: `1px solid ${HAIRLINE}`, borderBottom: `1px solid ${HAIRLINE}` }}>
      <p
        style={{
          margin: "0 0 8px",
          fontFamily: SERIF,
          fontSize: 32,
          lineHeight: 1,
          fontVariantNumeric: "tabular-nums",
          background: "linear-gradient(180deg, #E9E4D8 20%, rgba(233,228,216,0.65) 100%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          WebkitTextFillColor: "transparent",
        }}
      >
        {shown}
      </p>
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 10, letterSpacing: "0.2em", color: PAPER_FAINT }}>
        {metric.label}
      </p>
    </div>
  );
}

export default function DashboardInGlass() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });

  // ── perspective eases toward flat as the section scrolls to center (FM only) ──
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });
  const ryRaw = useTransform(scrollYProgress, [0, 1], [-8, 0]);
  const rxRaw = useTransform(scrollYProgress, [0, 1], [4, 0]);
  const rotateY = useSpring(ryRaw, { stiffness: 120, damping: 24 });
  const rotateX = useSpring(rxRaw, { stiffness: 120, damping: 24 });

  // ── streaming runs table on the ticker cadence; paused off-screen ────────────
  const [rows, setRows] = useState<string[]>(() => RUN_ROWS.slice(0, 4));
  const feedRef = useRef(0);
  useEffect(() => {
    if (reduced || !inView) return;
    const id = window.setInterval(() => {
      feedRef.current = (feedRef.current + 1) % RUN_ROWS.length;
      setRows((prev) => [RUN_ROWS[feedRef.current], ...prev].slice(0, 5));
    }, TICKER_CADENCE_MS);
    return () => window.clearInterval(id);
  }, [reduced, inView]);

  // ── scripted cursor + approval gate (useAnimate loop; paused off-screen) ─────
  const [cursorScope, animate] = useAnimate();
  const [gate, setGate] = useState<"PENDING" | "APPROVED">(reduced ? "APPROVED" : "PENDING");
  const [ripple, setRipple] = useState(false);

  useEffect(() => {
    if (reduced || !inView) return;
    let cancelled = false;
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    // waypoints in the frame's local px space (see approve-button position below)
    async function loop() {
      while (!cancelled) {
        setGate("PENDING");
        await animate(cursorScope.current, { x: 250, y: 40, opacity: 1 }, { duration: 0.1 });
        await animate(cursorScope.current, { x: 214, y: 150 }, { duration: 0.9, ease: EASE });
        if (cancelled) return;
        setRipple(true);
        await animate(cursorScope.current, { scale: 0.9 }, { duration: 0.12 });
        await animate(cursorScope.current, { scale: 1 }, { duration: 0.18 });
        setGate("APPROVED");
        await delay(300);
        setRipple(false);
        await animate(cursorScope.current, { x: 250, y: 200, opacity: 0 }, { duration: 0.7, ease: EASE });
        await delay(2200);
      }
    }
    void loop();
    return () => {
      cancelled = true;
    };
  }, [reduced, inView, animate, cursorScope]);

  return (
    <section
      ref={sectionRef}
      aria-label="Live operations ledger"
      style={{ borderTop: `1px solid ${HAIRLINE}`, padding: "140px 0", background: INK_0, overflow: "hidden" }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px" }}>
        <p style={{ margin: "0 0 20px", fontFamily: MONO, fontSize: 11, letterSpacing: "0.2em", color: PAPER_DIM, display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{ width: 7, height: 7, borderRadius: "50%", background: SIGNAL, boxShadow: `0 0 10px ${SIGNAL}` }}
            aria-hidden
          />
          LIVE — OPERATIONS LEDGER
        </p>
        <h2
          style={{
            margin: "0 0 56px",
            fontFamily: SERIF,
            fontWeight: 400,
            fontSize: "clamp(40px, 5vw, 64px)",
            lineHeight: 1.08,
            letterSpacing: "-0.015em",
            maxWidth: 640,
            color: PAPER,
            textWrap: "balance",
          }}
        >
          The proof runs in the open.
        </h2>

        {/* ── the glass frame (perspective wrapper → preserve-3d frame → Z layers) ── */}
        <div style={{ perspective: 1200, perspectiveOrigin: "center" }}>
          <motion.div
            style={{
              transformStyle: "preserve-3d",
              rotateY: reduced ? -8 : rotateY,
              rotateX: reduced ? 4 : rotateX,
              position: "relative",
              maxWidth: 760,
              margin: "0 auto",
              border: `1px solid ${HAIRLINE_STRONG}`,
              background: `linear-gradient(160deg, ${INK_1} 0%, ${INK_2} 100%)`,
            }}
          >
            {/* glass highlight streaks (decorative, no pointer) */}
            <div
              aria-hidden
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background:
                  "linear-gradient(115deg, rgba(233,228,216,0.06) 0%, transparent 18%, transparent 82%, rgba(233,228,216,0.03) 100%)",
                transform: "translateZ(1px)",
              }}
            />

            {/* header bar — Z-lifted */}
            <div
              style={{
                transform: "translateZ(40px)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 18px",
                borderBottom: `1px solid ${HAIRLINE}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  aria-hidden
                  style={{
                    width: 22,
                    height: 22,
                    display: "grid",
                    placeItems: "center",
                    border: `1px solid ${HAIRLINE_STRONG}`,
                    fontFamily: SERIF,
                    fontSize: 13,
                    color: PAPER,
                  }}
                >
                  Nx
                </span>
                <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: "0.2em", color: PAPER_DIM }}>
                  NEXSONIUM · OPERATIONS LEDGER
                </span>
              </div>
              <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: "0.2em", color: PAPER_FAINT }}>
                418,000 EVENTS/HR
              </span>
            </div>

            {/* metric row — Z-lifted */}
            <div style={{ transform: "translateZ(28px)", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", borderTop: `1px solid ${HAIRLINE}` }}>
              {METRICS.map((m) => (
                <MetricCell key={m.label} metric={m} run={inView} />
              ))}
            </div>

            {/* runs table — streams on ticker cadence */}
            <div style={{ transform: "translateZ(16px)", padding: "10px 0" }}>
              {rows.map((row, i) => (
                <motion.div
                  key={`${row}-${i}-${feedRef.current}`}
                  initial={reduced ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: i === 0 ? 1 : 0.55 - i * 0.08, y: 0 }}
                  transition={{ duration: 0.42, ease: EASE }}
                  style={{
                    padding: "9px 18px",
                    fontFamily: MONO,
                    fontSize: 12,
                    letterSpacing: "0.06em",
                    color: PAPER_DIM,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    borderBottom: `1px solid ${HAIRLINE}`,
                  }}
                >
                  <span style={{ color: i === 0 ? SIGNAL : PAPER_FAINT }}>{i === 0 ? "▸ " : "  "}</span>
                  {row}
                </motion.div>
              ))}
            </div>

            {/* approval-gate row — the cursor's target — Z-lifted highest */}
            <div
              style={{
                transform: "translateZ(52px)",
                position: "relative",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 18px",
                borderTop: `1px solid ${HAIRLINE_STRONG}`,
                background: CARD_BG,
              }}
            >
              <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.1em", color: PAPER_DIM }}>
                APPROVAL GATE · PAYMENT &gt; $50K
              </span>
              <span
                style={{
                  position: "relative",
                  fontFamily: MONO,
                  fontSize: 11,
                  letterSpacing: "0.14em",
                  padding: "6px 12px",
                  borderRadius: 2,
                  border: `1px solid ${gate === "APPROVED" ? SIGNAL : HAIRLINE_STRONG}`,
                  color: gate === "APPROVED" ? SIGNAL : PAPER,
                  transition: "color 200ms cubic-bezier(0.16,1,0.3,1), border-color 200ms cubic-bezier(0.16,1,0.3,1)",
                }}
              >
                {gate === "APPROVED" ? "APPROVED ✓" : "APPROVE"}
                {/* click ripple */}
                <motion.span
                  aria-hidden
                  initial={false}
                  animate={ripple ? { scale: 2.4, opacity: 0 } : { scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 2,
                    border: `1px solid ${SIGNAL}`,
                    pointerEvents: "none",
                  }}
                />
              </span>

              {/* scripted cursor (SVG), lifted above the frame in Z */}
              {!reduced && (
                <motion.svg
                  ref={cursorScope}
                  width="20"
                  height="24"
                  viewBox="0 0 20 24"
                  aria-hidden
                  initial={{ x: 250, y: 40, opacity: 0 }}
                  style={{ position: "absolute", top: 0, left: 0, transform: "translateZ(70px)", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))" }}
                >
                  <path d="M2 2 L2 18 L6 14 L9 21 L12 20 L9 13 L15 13 Z" fill={PAPER} stroke={INK_0} strokeWidth="1" />
                </motion.svg>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
```

**Reduced-motion behavior (verify):** `rotateY/rotateX` fall back to the static pose (`-8`/`4`), no `useScroll` link drives them meaningfully (springs are bypassed), the runs interval never starts (all 4 rows shown filled), `MetricCell` shows final values immediately, `gate` starts `APPROVED`, and the cursor SVG is not rendered. Fully-filled static state, no motion.

- [ ] **Step 2: Typecheck**

Run:
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npx tsc --noEmit
```
Expected: clean. (`rotateY`/`rotateX` accept `MotionValue<number> | number` on `motion.div` style — the `reduced ? number : MotionValue` union is valid.)

- [ ] **Step 3: Visual smoke via dev server (boss, Playwright MCP)**

Run `npm run dev`, navigate to `/` at 1440×900, scroll to the dashboard. Confirm: the frame reads as a product tilted in 3D, tilt eases toward flat as it centers, rows stream a new top row every ~3.4s (top row signal-green, older rows dimmer), metrics count up once on entry, the cursor travels to APPROVE, clicks (ripple), and the gate flips to `APPROVED ✓` (signal), then loops. Scroll away and back: timers pause off-screen and resume. Exactly zero aurum at rest; signal only on the live dot, active row marker, and approved gate.

- [ ] **Step 4: Commit the dashboard (boss only)**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
git add src/components/systems/DashboardInGlass.tsx
git commit -m "feat(home): DashboardInGlass CSS-3D live ledger (Framer Motion, no gsap)"
```
Append footer:
```
Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
```

---

## Task 4: Wire both systems into `src/app/page.tsx` below the hero

**Files:**
- Modify: `src/app/page.tsx` (replace the phase-02 stub sections for "how a task runs" / "platform properties" and the "product/ledger" placeholder)

- [ ] **Step 1: Inspect the current page to find the stub sections**

Run:
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
Get-Content "src\app\page.tsx"
```
Identify (a) the hero block and (b) the two phase-02 placeholder sections that phase-04 replaces: the Section-01 "Four properties / how a task runs" stub and the product/ledger stub. Note their exact JSX so the edit is a precise swap, not an append.

- [ ] **Step 2: Add the imports at the top of `page.tsx`**

Add (after existing imports):
```tsx
import ScrollFilmMount from "@/components/systems/ScrollFilmMount";
import DashboardInGlass from "@/components/systems/DashboardInGlass";
```
`page.tsx` stays a Server Component — `ScrollFilmMount` is the client boundary that owns the `ssr:false` dynamic import; `DashboardInGlass` is a client component but SSR-safe (Framer Motion renders on the server fine), so a direct import is correct.

- [ ] **Step 3: Replace the two stub sections with the real systems**

Delete the phase-02 Section-01 stub and the product/ledger stub, and in their place (immediately below the hero, in reading order) render:
```tsx
{/* Section 01 — THE PLATFORM: pinned 4-chapter film (phase-04) */}
<ScrollFilmMount />

{/* Live operations ledger — product in glass (phase-04) */}
<DashboardInGlass />
```
Preserve the surrounding section order established by phase-02/03 (hero → film → dashboard → [phase-05 proof/CTA follow later]). If phase-02 wrapped stubs in `<section id="platform">`-style anchors used by nav, keep the anchor by moving the `id` onto `ScrollFilmMount`'s wrapper — pass an `id` prop through if the nav deep-links to it; otherwise no anchor is needed.

- [ ] **Step 4: Build green**

Run:
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
npm run build
```
Expected: `next build` completes with no type/lint errors and no "ssr:false is not allowed in Server Components" error (that error means the dynamic import leaked into `page.tsx` directly — it must live in `ScrollFilmMount.tsx`).

- [ ] **Step 5: Confirm gsap is NOT in the shared/first-load bundle (ADR-002 gate preview)**

Run:
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
Get-ChildItem -Recurse ".next\static\chunks" -Filter *.js | Select-String -Pattern "ScrollTrigger" -List | Select-Object Path
```
Expected: `ScrollTrigger` appears ONLY in an async/lazy chunk (a hashed chunk that is the dynamic ScrollFilm import), NOT in `main-*.js`, `webpack-*.js`, or the page's first-load bundle. If it appears in a shared chunk, an eager import of `scroll-film-gsap.ts` leaked in — trace and remove it. (Phase-11 runs the formal bundle gate; this is the early check.)

- [ ] **Step 6: Commit the wiring (boss only)**

```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
git add src/app/page.tsx
git commit -m "feat(home): mount ScrollFilm + DashboardInGlass below hero"
```
Append footer:
```
Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
```

---

## Task 5: Verification — 60fps, zero CLS, iOS pin, mobile no-pin

**Files:** none created (verification + notes). Use `npm run dev` + Playwright MCP (`mcp__playwright__browser_*`) and the boss's device access.

- [ ] **Step 1: Zero-CLS confirmation (risk 8)**

In Chrome DevTools → Performance, record a page load + a slow scroll through the film. Confirm **Cumulative Layout Shift ≈ 0** and that NO pin-spacer element was injected (inspect the film: the sticky stage is `position:fixed` during pin, and no sibling spacer `div` appears — that is the `pinSpacing:false` + pre-sized 400vh wrapper working). Also confirm the dynamic mount did not shift content below it (the loading fallback reserved 400vh).

- [ ] **Step 2: 60fps scroll check (desktop)**

In DevTools Performance, record scrolling the film top-to-bottom and the dashboard entering. Confirm a sustained ~60fps with no long tasks tied to layout/paint. Verify only compositor-friendly properties animate: the film uses `transform`/`opacity` (autoAlpha, yPercent, pathLength) and the dashboard uses `transform` (rotateX/Y, translateZ) + `opacity`. If any frame shows "Recalculate Style/Layout" spikes during scroll, find the offending animated property (must be transform/opacity only) and fix. Confirm `will-change: transform, opacity` is present on the film chapter panels and NOT sprayed onto static nodes.

- [ ] **Step 3: iOS Safari pin test (risk 1 — DO THIS HERE, not phase-11)**

The pinned film runs at ≥768px, so the iOS surface at risk is **iPad Safari** (phones <768px use the stacked no-pin fallback and are exempt from pin jitter by design). On a real iPad (or BrowserStack iOS Safari, iPad viewport):
  - Scroll the film slowly and quickly; watch for pin jitter, the stage drifting out of place, or Lenis/ScrollTrigger desync (chapters lagging the scroll or snapping late).
  - Rotate portrait↔landscape mid-film and continue scrolling — confirm no stuck pin and that `ScrollTrigger.config({ ignoreMobileResize: true })` (Task 1) prevented an address-bar-driven refresh storm.
  - Confirm the snap settles on a chapter (no half-states) after a flick.
  Record the result inline here: `[ ] iPad Safari pin: PASS / notes: ______`. If jitter appears, the first remedies (in order) are: raise `scrub` to `1`, verify `useLenis()` returns the singleton (not null — null means the film fell back to native scroll and the `lenis.on('scroll', …)` sync never bound), and confirm phase-01 Lenis uses window scrolling (else add the `scrollerProxy` contingency from Task 1). Do not defer any iOS pin defect to phase-11.

- [ ] **Step 4: Mobile no-pin fallback at 375px**

Playwright MCP: resize to 375×812, reload `/`. Confirm the film section is **stacked** (four chapters laid out vertically, each fading up on scroll via `whileInView`), with **no pinning** and no horizontal scroll. Confirm the dashboard frame fits within 375px (frame `max-width:760` shrinks with the container; no overflow-x — the section has `overflow:hidden`). Confirm the experience reads calmer/faster than desktop (the design mandate). Screenshot both sections at 375px for the boss.

- [ ] **Step 5: Reduced-motion sweep**

Playwright MCP: emulate `prefers-reduced-motion: reduce` (`mcp__playwright__browser_*` with the reduced-motion media override, or DevTools Rendering → Emulate CSS media). Reload `/`. Confirm: the film renders as a **static 4-panel grid** (all chapters visible, no pin, no scrub, threads shown fully drawn); the dashboard renders **fully filled** (all rows, final metric values, gate `APPROVED ✓`, no cursor, static tilt). No animation runs.

- [ ] **Step 6: Screenshot-compare vs design intent (baseline-exempt)**

Both systems are net-new (no export baseline — record "baseline-exempt, per ADR-004 precedent" in the phase-04 fidelity checklist). Capture 1440px + 375px screenshots of the film (each of the 4 chapters) and the dashboard, and review against `design/tokens.md` discipline: exactly one aurum per viewport in the film (eyebrow `01`); zero aurum at rest in the dashboard; signal green ONLY on live elements (drawing thread, node dots, verified ✓, live dot, active row, approved gate); serif headlines < 8 words; mono labels uppercase with index; hairlines never brighter than `0.14`; no straight quotes in any rendered copy. File the screenshots under `design/reference/home-phase-04/` for the boss's review (this directory is a review artifact, not a compare baseline).

- [ ] **Step 7: Record verification outcomes**

Tick the sub-results here:
```
[ ] CLS ≈ 0, no pin-spacer injected
[ ] 60fps film scroll + dashboard entry (transform/opacity only)
[ ] gsap only in async chunk (ADR-002)
[ ] iPad Safari pin: PASS
[ ] 375px stacked no-pin, no overflow-x
[ ] reduced-motion static states (film grid + filled dashboard)
[ ] accent discipline: 1 aurum/viewport (film), 0 aurum rest (dashboard), signal live-only
```

---

## Task 6: STOP — boss review + git commit

- [ ] **Step 1: STOP for boss review.** Do not proceed past this point autonomously. Present to the boss (Fable): the four commits from Tasks 1–4, the Task-5 verification checklist (all boxes ticked, iPad Safari pin result recorded), and the 1440px + 375px screenshots of the film chapters and dashboard.

- [ ] **Step 2: Boss confirms exit criteria are met:**
  - Film scrubs at 60fps on desktop and stacks (no pin) on mobile.
  - Dashboard looks alive (streaming rows, count-ups, scripted cursor, approval flip) and pauses off-screen.
  - Zero CLS from the pin; no pin-spacer injected.
  - iOS (iPad) pin verified in THIS phase.
  - gsap confined to the ScrollFilm async chunk (ADR-002).
  - Accent discipline honored (aurum once/none per viewport; signal live-only).

- [ ] **Step 3: Boss makes the final phase commit / tag.** If any fixup commits were needed during review, the boss stages and commits them here (workers never run git). Then squash-note the phase in the plan tracker and mark phase-04 complete. Example wrap commit if fixups occurred:
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
git add -A
git commit -m "chore(home): phase-04 review fixups (film + dashboard)"
```
Append footer:
```
Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
```

---

## Self-review (author's checklist against the phase-04 spec)

1. **Scroll-film-gsap.ts** — ✅ only gsap import; registers ScrollTrigger; `lenis.on('scroll', ScrollTrigger.update)`; no global rAF (Lenis owns it); `ScrollTrigger.refresh()` on mount + `document.fonts.ready`; unmount kills its own triggers (`ctx.revert()`) + unsubscribes Lenis; exact Lenis handle via `useLenis()` (documented contract) with wrapper contingency.
2. **ScrollFilm.tsx** — ✅ pre-sized `min-height:400vh` wrapper; `pin:true`(via `pin:stage`)+`scrub`+`snap:1/3`; four chapters (ORCHESTRATE/REASON/ACT/AUDIT, copy verbatim) crossfade; task card → agent thread (signal-green FM `pathLength` draw) → execution with mono log lines → verified ✓ + report card; mono progress rail 01–04; transform/opacity only + `will-change` discipline; mobile <768px = stacked reveals (no pin); dynamically imported `ssr:false` via `ScrollFilmMount`; reduced-motion = static 4-panel grid.
3. **DashboardInGlass.tsx** — ✅ DOM composite (not WebGL); `perspective:1200px` + `rotateY(-8) rotateX(4)` + `preserve-3d`; hairline border + glass highlight streaks; header bar; runs table streaming on 3400ms ticker cadence; scripted SVG cursor along waypoints with click-ripple toggling the approval gate; `MetricCell` count-ups; perspective eases toward flat via FM `useScroll`/`useTransform`/`useSpring` (NO gsap); all timers pause off-screen via `useInView`; reduced-motion = filled static state.
4. **Wiring** — ✅ both mounted below the hero in `page.tsx`, replacing phase-02 stubs; Server Component preserved via client mount wrapper.
5. **Verification** — ✅ build green; explicit iOS (iPad) Safari pin test in THIS phase (risk 1); 60fps check; screenshot-compare (baseline-exempt); mobile no-pin at 375px; reduced-motion sweep; ADR-002 bundle check.
6. **No placeholders / numbers discipline** — ✅ every rendered number is ledger-safe or a verbatim copy.md ticker string; all copy uses curly quotes; no TBD.

**Exit criteria (restated):** film scrubs at 60fps desktop, stacks on mobile; dashboard looks alive; zero CLS from the pin; iOS pin verified.
