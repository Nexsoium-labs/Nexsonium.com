// src/components/sections/home/Hero.tsx
//
// The Home hero — the single most important viewport on the site. Full-viewport
// cinematic composition: masked serif H1 (the LCP element — pure CSS, see
// globals.css §"Hero H1"), two CTAs, the Nx element tile in its warm well, and
// the living background stack (ink-fluid shader + particle embers) behind it,
// with the HeroTicker docked at the section bottom.
//
// LCP discipline (risk 5): the H1 is deliberately NOT the RevealLines primitive.
// It uses explicit 2-line spans + a pure-CSS keyframe reveal so it paints on
// first paint without waiting for hydration, with reserved line-box heights (no
// CLS). The sub-line is the measured mobile LCP element, so it too uses the
// pure-CSS first-paint reveal (globals.css .reveal-immediate) rather than a
// JS/hydration-gated m.* reveal. CTAs / trust sit BELOW it, so their JS-driven
// m.* reveals are fine. ParticleField + InkFluidLayer mount only after
// requestIdleCallback so they never compete with hydration/LCP.
//
// Aurum discipline: the ONE resting aurum is the eyebrow "Nx". The Nx-tile radial
// and particle embers are atmosphere tier (alpha <= 0.14); the tile's top-edge
// sweep is PLATINUM, not aurum.

"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { m } from "motion/react";
import { EASE } from "@/lib/motion/constants";
import { routes } from "@/data/site";
import { HERO_COPY } from "@/data/home";
import HeroTicker from "@/components/systems/LivingTicker/HeroTicker";

// Client-only, idle-mounted living backgrounds (never SSR'd; never block LCP).
const ParticleField = dynamic(
  () => import("@/components/systems/ParticleField"),
  { ssr: false },
);
const InkFluidLayer = dynamic(
  () => import("@/components/systems/InkFluidLayer"),
  { ssr: false },
);

function useIdleReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void) => number;
    };
    const id = w.requestIdleCallback
      ? w.requestIdleCallback(() => setReady(true))
      : window.setTimeout(() => setReady(true), 300);
    return () => {
      if (w.requestIdleCallback)
        (
          window as unknown as { cancelIdleCallback?: (h: number) => void }
        ).cancelIdleCallback?.(id as number);
      else clearTimeout(id as number);
    };
  }, []);
  return ready;
}

export default function Hero() {
  const idleReady = useIdleReady();

  return (
    <section
      aria-label="Nexsonium — the element of autonomous operations"
      style={{
        position: "relative",
        minHeight: "100svh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        borderBottom: "1px solid var(--color-hairline)",
      }}
    >
      {/* ---- Living background stack (behind content) ---- */}
      {idleReady && <InkFluidLayer />}
      {idleReady && <ParticleField className="hero-particles" />}

      {/* warm aurum atmosphere (top) + cool wash (bottom) — tokens §5 / §8.2 */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: -280,
          left: "50%",
          transform: "translateX(-50%)",
          width: 1100,
          height: 900,
          background:
            "radial-gradient(closest-side, var(--color-aurum-glow), transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div
        aria-hidden
        style={{
          position: "absolute",
          bottom: -240,
          right: "-10%",
          width: 900,
          height: 700,
          background:
            "radial-gradient(closest-side, rgba(150,160,190,0.06), transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* ---- Content ---- */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          flex: 1,
          width: "100%",
          maxWidth: 1200,
          margin: "0 auto",
          padding: "140px 32px 96px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 64,
          alignItems: "center",
        }}
      >
        {/* Left */}
        <div>
          <p
            style={{
              margin: "0 0 28px",
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "var(--color-paper-dim)",
            }}
          >
            <span style={{ color: "var(--color-aurum)" }}>
              {HERO_COPY.eyebrowIndex}
            </span>{" "}
            · {HERO_COPY.eyebrowText}
          </p>

          {/* LCP element — pure-CSS masked reveal (see globals.css). No JS. */}
          <h1 className="hero-h1" data-hero-lines>
            <span className="hero-line">
              <span className="hero-line-inner">The element of</span>
            </span>
            <span className="hero-line">
              <span className="hero-line-inner">
                <em>autonomous</em> operations.
              </span>
            </span>
          </h1>

          {/* Mobile LCP element — pure-CSS first-paint reveal (see globals.css
              .reveal-immediate), not a JS-gated m.* reveal, so it paints at FCP. */}
          <p
            className="reveal-immediate"
            style={{
              margin: "0 0 44px",
              maxWidth: 520,
              fontFamily: "var(--font-sans)",
              fontSize: 19,
              lineHeight: 1.6,
              color: "var(--color-paper-dim)",
            }}
          >
            {HERO_COPY.subLine}
          </p>

          <m.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.22 }}
            style={{ display: "flex", flexWrap: "wrap", gap: 16 }}
          >
            <a href={routes.demo} className="hero-cta-primary">
              {HERO_COPY.ctaPrimaryLabel}
            </a>
            <a href={routes.platform} className="hero-cta-ghost">
              {HERO_COPY.ctaGhostLabel}&nbsp;&rarr;
            </a>
          </m.div>

          <m.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.28 }}
            style={{
              margin: "44px 0 0",
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              letterSpacing: "0.2em",
              color: "var(--color-paper-faint)",
            }}
          >
            {HERO_COPY.trustLine}
          </m.p>
        </div>

        {/* Right — the Nx element tile in its warm well */}
        <div
          style={{
            position: "relative",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: 520,
              height: 520,
              background:
                "radial-gradient(closest-side, rgba(201,169,97,0.12), transparent 70%)",
              pointerEvents: "none",
            }}
          />
          <HeroSchematic />
          <HeroElementTile />
        </div>
      </div>

      {/* ---- Living System ticker, docked at hero bottom ---- */}
      <HeroTicker />
    </section>
  );
}

/* Decorative signal-green node network behind the tile (aria-hidden, tokens §1 signal). */
function HeroSchematic() {
  const S = "rgba(70,194,136,0.22)";
  const N = "rgba(70,194,136,0.55)";
  const nodes: ReadonlyArray<readonly [number, number]> = [
    [60, 120],
    [200, 230],
    [360, 150],
    [500, 250],
    [280, 400],
    [430, 470],
    [120, 430],
  ];
  return (
    <svg
      aria-hidden
      width={560}
      height={560}
      viewBox="0 0 560 560"
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
        opacity: 0.6,
        pointerEvents: "none",
      }}
    >
      <g stroke={S} strokeWidth={1} fill="none">
        <line x1={60} y1={120} x2={200} y2={230} />
        <line x1={200} y1={230} x2={360} y2={150} />
        <line x1={360} y1={150} x2={500} y2={250} />
        <line x1={200} y1={230} x2={280} y2={400} />
        <line x1={280} y1={400} x2={430} y2={470} />
        <line x1={280} y1={400} x2={120} y2={430} />
        <line x1={360} y1={150} x2={280} y2={400} />
        <line x1={500} y1={250} x2={430} y2={470} />
        <line x1={60} y1={120} x2={120} y2={430} />
      </g>
      <g fill={N}>
        {nodes.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.5} />
        ))}
      </g>
    </svg>
  );
}

/* The Nexsonium element tile — bespoke hero showcase (tokens §7). 1:1, sharp corners. */
function HeroElementTile() {
  return (
    <div className="hero-tile">
      <span aria-hidden className="hero-tile-sweep" />
      <svg
        width={340}
        height={340}
        viewBox="0 0 200 200"
        role="img"
        aria-label="Nx — the Nexsonium element tile"
        style={{ position: "relative" }}
      >
        <defs>
          <radialGradient id="nxTileInner" cx="50%" cy="36%" r="80%">
            <stop offset="0%" stopColor="rgba(233,228,216,0.05)" />
            <stop offset="100%" stopColor="rgba(233,228,216,0)" />
          </radialGradient>
        </defs>
        <rect
          x={1}
          y={1}
          width={198}
          height={198}
          fill="url(#nxTileInner)"
          stroke="var(--color-hairline-strong)"
          strokeWidth={1}
        />
        <rect
          x={7}
          y={7}
          width={186}
          height={186}
          fill="none"
          stroke="var(--color-hairline)"
          strokeWidth={1}
        />
        <text
          x={16}
          y={28}
          fontFamily="var(--font-mono)"
          fontSize={9}
          letterSpacing="1.5"
          fill="#8D8A80"
        >
          2022
        </text>
        <text
          x={183}
          y={28}
          textAnchor="end"
          fontFamily="var(--font-mono)"
          fontSize={9}
          letterSpacing="1.5"
          fill="#88827A"
        >
          284.07
        </text>
        <text
          x={100}
          y={122}
          textAnchor="middle"
          fontFamily="var(--font-serif)"
          fontSize={78}
          fill="#E9E4D8"
        >
          Nx
        </text>
        <text
          x={100}
          y={150}
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize={9}
          letterSpacing="3"
          fill="#8D8A80"
        >
          NEXSONIUM
        </text>
        <text
          x={100}
          y={166}
          textAnchor="middle"
          fontFamily="var(--font-mono)"
          fontSize={6.5}
          letterSpacing="1.5"
          fill="#88827A"
        >
          AUTONOMOUS OPERATIONS
        </text>
      </svg>
    </div>
  );
}
