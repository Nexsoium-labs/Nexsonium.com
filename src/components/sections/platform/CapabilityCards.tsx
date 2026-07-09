// src/components/sections/platform/CapabilityCards.tsx
"use client";
import { m } from "motion/react";
import { CAPABILITIES } from "@/data/platform";
import { CapabilitySchematic } from "./CapabilitySchematic";

const EASE = [0.16, 1, 0.3, 1] as const;

export function CapabilityCards() {
  return (
    <section id="agents" style={{ padding: "120px 32px", borderBottom: "1px solid var(--hairline)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <p style={{ margin: "0 0 24px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}>
          <span style={{ color: "var(--aurum)" }}>{CAPABILITIES.eyebrowIndex}</span> — {CAPABILITIES.eyebrowLabel}
        </p>
        <h2 style={{ margin: "0 0 72px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.08, letterSpacing: "-0.015em", color: "var(--paper)", maxWidth: 620, textWrap: "balance" }}>
          {CAPABILITIES.h2}
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 1, background: "var(--hairline)", border: "1px solid var(--hairline)" }}>
          {CAPABILITIES.cards.map((c, i) => (
            <m.article
              key={c.title}
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, ease: EASE, delay: (i % 2) * 0.07 }}
              style={{ background: "var(--ink-0)", padding: "40px 32px", display: "flex", flexDirection: "column", gap: 20 }}
            >
              <CapabilitySchematic kind={c.schematic} />
              <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.2em", color: "var(--paper-faint)" }}>
                CAPABILITY {c.index}
              </p>
              <h3 style={{ margin: 0, fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: 26, lineHeight: 1.15, color: "var(--paper)" }}>
                {c.title}
              </h3>
              <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: 15, lineHeight: 1.65, color: "var(--paper-dim)", maxWidth: 460 }}>
                {c.body}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
                {c.meta.map((tag) => (
                  <span key={tag} style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.1em", color: "var(--paper-faint)", border: "1px solid var(--hairline)", padding: "4px 8px" }}>
                    {tag}
                  </span>
                ))}
              </div>
            </m.article>
          ))}
        </div>
      </div>
    </section>
  );
}
