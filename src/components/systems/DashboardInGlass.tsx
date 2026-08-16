// src/components/systems/DashboardInGlass.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import {
  m,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useAnimate,
} from "motion/react";
// SSR-safe reduced-motion signal (returns false until mounted) — using Framer's
// useReducedMotion here caused a hydration mismatch (React #418) because it reads
// false on the server but true on a reduced-motion client, diverging every
// `reduced`-dependent render. This hook keeps SSR === first client render.
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

// ── tokens (verbatim from design/tokens.md v1.1) ───────────────────────────────
const INK_0 = "#070709";
const INK_1 = "#0C0C10";
const INK_2 = "#131318";
const PAPER = "#E9E4D8";
const PAPER_DIM = "#8D8A80";
// tokens.md v1.2 / ADR-007 — a11y split: FAINT_TEXT (#88827A, >=4.5:1 on ink)
// for informational text; PAPER_FAINT_DECORATIVE (original #56544D, 2.65:1)
// only for non-text marks, always paired with aria-hidden.
const FAINT_TEXT = "#88827A";
const PAPER_FAINT_DECORATIVE = "#56544D";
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
  const reduced = usePrefersReducedMotion();
  // SSR-deterministic initial value. useReducedMotion() is false on the server
  // (no matchMedia) but true on a reduced-motion client, so deriving the initial
  // render from `reduced` mismatches on hydration → React #418. Always start at 0;
  // the effect below jumps reduced-motion users to the final value after mount.
  const [display, setDisplay] = useState(0);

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
        data-count={metric.value}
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
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 10, letterSpacing: "0.2em", color: FAINT_TEXT }}>
        {metric.label}
      </p>
    </div>
  );
}

export default function DashboardInGlass() {
  const reduced = usePrefersReducedMotion();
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
      setRows((prev) => [RUN_ROWS[feedRef.current]!, ...prev].slice(0, 5));
    }, TICKER_CADENCE_MS);
    return () => window.clearInterval(id);
  }, [reduced, inView]);

  // ── scripted cursor + approval gate (useAnimate loop; paused off-screen) ─────
  const [cursorScope, animate] = useAnimate();
  // Start "PENDING" on both server and client (useReducedMotion is false on the
  // server → deriving the initial gate from `reduced` mismatches on hydration →
  // React #418). The effect below resolves reduced-motion users to APPROVED.
  const [gate, setGate] = useState<"PENDING" | "APPROVED">("PENDING");
  const [ripple, setRipple] = useState(false);

  useEffect(() => {
    if (reduced) {
      setGate("APPROVED");
      return;
    }
    if (!inView) return;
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
      data-simulation="true"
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
          <m.div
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
              <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: "0.2em", color: FAINT_TEXT }}>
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
                <m.div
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
                  {/* decorative row-marker glyph, redundant with the row text
                      itself — aria-hidden per ADR-007 so it can keep the
                      darker decorative token. */}
                  <span aria-hidden="true" style={{ color: i === 0 ? SIGNAL : PAPER_FAINT_DECORATIVE }}>
                    {i === 0 ? "▸ " : "  "}
                  </span>
                  {row}
                </m.div>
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
                <m.span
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

              {/* Scripted cursor (SVG), lifted above the frame in Z. Rendered
                  UNCONDITIONALLY (not gated on `reduced`) so the SSR and client
                  trees match — a `{!reduced && …}` gate omits this element on a
                  reduced-motion client while the server (useReducedMotion=false)
                  includes it → hydration HTML mismatch (React #418). It starts at
                  opacity 0 and is aria-hidden; the animation loop above returns
                  early for reduced-motion users, so it simply stays invisible. */}
              <m.svg
                ref={cursorScope}
                width="20"
                height="24"
                viewBox="0 0 20 24"
                aria-hidden
                initial={{ x: 250, y: 40, opacity: 0 }}
                style={{ position: "absolute", top: 0, left: 0, transform: "translateZ(70px)", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))" }}
              >
                <path d="M2 2 L2 18 L6 14 L9 21 L12 20 L9 13 L15 13 Z" fill={PAPER} stroke={INK_0} strokeWidth="1" />
              </m.svg>
            </div>
          </m.div>
        </div>
      </div>
    </section>
  );
}
