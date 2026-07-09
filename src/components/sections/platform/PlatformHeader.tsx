// src/components/sections/platform/PlatformHeader.tsx
"use client";
import { m } from "motion/react";
import { AtmosphereGlow } from "@/components/chrome/AtmosphereGlow";
import { HEADER } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1] as const;

export function PlatformHeader() {
  return (
    <header style={{ position: "relative", overflow: "hidden", padding: "172px 32px 88px", borderBottom: "1px solid var(--hairline)" }}>
      <AtmosphereGlow variant="cool" />
      <div style={{ position: "relative", maxWidth: 1200, margin: "0 auto" }}>
        <m.p
          initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          style={{ margin: "0 0 24px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}
        >
          <span style={{ color: "var(--aurum)" }}>{HEADER.eyebrowIndex}</span> — {HEADER.eyebrowLabel}
        </m.p>
        <m.h1
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.07 }}
          style={{ margin: "0 0 28px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(40px, 5vw, 64px)", lineHeight: 1.06, letterSpacing: "-0.015em", color: "var(--paper)", maxWidth: 900 }}
        >
          {HEADER.h1Lead}<em style={{ fontStyle: "italic" }}>{HEADER.h1Accent}</em>{HEADER.h1Tail}
        </m.h1>
        <m.p
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.14 }}
          style={{ margin: 0, maxWidth: 560, fontFamily: "var(--font-sans)", fontSize: 19, lineHeight: 1.6, color: "var(--paper-dim)" }}
        >
          {HEADER.sub}
        </m.p>
      </div>
    </header>
  );
}
