// src/components/systems/ScrollFilm.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { m, useReducedMotion, type Transition } from "motion/react";
import { useScrollFilm } from "@/lib/motion/scroll-film-gsap";

// ── tokens (verbatim from design/tokens.md v1.1) ───────────────────────────────
const INK_0 = "#070709";
const PAPER = "#E9E4D8";
const PAPER_DIM = "#8D8A80";
// tokens.md v1.2 / ADR-007 — a11y split: FAINT_TEXT (#88827A, >=4.5:1 on ink)
// for informational text; PAPER_FAINT_DECORATIVE (original #56544D, 2.65:1)
// only for non-text marks, always paired with aria-hidden.
const FAINT_TEXT = "#88827A";
const PAPER_FAINT_DECORATIVE = "#56544D";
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
          <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.2em", color: FAINT_TEXT }}>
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
                {/* decorative bullet glyph (✓/›), redundant with the line text
                    itself and the row's own color state — aria-hidden per
                    ADR-007 so it can keep the darker decorative token. */}
                <span aria-hidden="true" style={{ color: isVerified ? SIGNAL : PAPER_FAINT_DECORATIVE }}>
                  {isVerified ? "✓" : "›"}
                </span>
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
        <m.path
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
  transition: Transition;
}) {
  return (
    <m.path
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
            color: i === activeIndex ? PAPER : FAINT_TEXT,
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
        data-simulation="true"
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
        data-simulation="true"
        style={{ borderTop: `1px solid ${HAIRLINE}`, padding: "96px 0" }}
      >
        {Header}
        <div style={{ maxWidth: 1200, margin: "40px auto 0", padding: "0 32px", display: "grid", gap: 64 }}>
          {CHAPTERS.map((c) => (
            <m.div
              key={c.index}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <ChapterScene chapter={c} draw="inview" />
            </m.div>
          ))}
        </div>
      </section>
    );
  }

  // ── FILM (desktop ≥768px, motion allowed): pinned scrub ──────────────────────
  return (
    <section aria-label="How Nx runs a task" data-simulation="true" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
      {/* Pre-sized wrapper supplies the 400vh scroll length. The stage is held by
          CSS position:sticky (below), NOT a GSAP pin — sticky reserves its own
          flow space so the stage can never pin/unpin-jump → zero CLS (risk 8). */}
      <div ref={rootRef} style={{ position: "relative", height: "400vh" }}>
        <div
          ref={stageRef}
          style={{
            position: "sticky",
            top: 0,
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
              <m.div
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
              </m.div>
            ))}
          </div>
          <div style={{ maxWidth: 1200, width: "100%", margin: "0 auto", padding: "24px 32px 40px" }}>{Rail}</div>
        </div>
      </div>
    </section>
  );
}
