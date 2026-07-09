// src/components/sections/platform/SecurityPillar.tsx
"use client";
import { m } from "motion/react";
import { SECURITY_PILLAR } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1] as const;

export function SecurityPillar() {
  return (
    <section id="security" style={{ padding: "120px 32px", borderBottom: "1px solid var(--hairline)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <m.p
          initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }}
          style={{ margin: "0 0 24px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}
        >
          <span style={{ color: "var(--aurum)" }}>{SECURITY_PILLAR.eyebrowIndex}</span> — {SECURITY_PILLAR.eyebrowLabel}
        </m.p>
        <m.h2
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE, delay: 0.07 }}
          style={{ margin: "0 0 20px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(32px, 4vw, 46px)", lineHeight: 1.1, letterSpacing: "-0.01em", color: "var(--paper)", maxWidth: 620 }}
        >
          {SECURITY_PILLAR.h1}
        </m.h2>
        <p style={{ margin: "0 0 28px", fontFamily: "var(--font-sans)", fontSize: 19, lineHeight: 1.6, color: "var(--paper-dim)", maxWidth: 560 }}>
          {SECURITY_PILLAR.sub}
        </p>
        <a href={SECURITY_PILLAR.href} style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", color: "var(--paper)", borderBottom: "1px solid var(--hairline-strong)", paddingBottom: 3, textDecoration: "none", whiteSpace: "nowrap" }}>
          {SECURITY_PILLAR.link}
        </a>
      </div>
    </section>
  );
}
