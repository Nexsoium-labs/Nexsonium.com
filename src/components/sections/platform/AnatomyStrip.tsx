// src/components/sections/platform/AnatomyStrip.tsx
"use client";
import { m } from "motion/react";
import { ANATOMY } from "@/data/platform";

const EASE = [0.16, 1, 0.3, 1] as const;

export function AnatomyStrip() {
  return (
    <section id="orchestration" style={{ padding: "96px 32px", borderBottom: "1px solid var(--hairline)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <p style={{ margin: "0 0 56px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}>
          {ANATOMY.eyebrow}
        </p>
        <div
          style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 0,
            borderTop: "1px solid var(--hairline)", borderLeft: "1px solid var(--hairline)",
            background: "rgba(233,228,216,0.02)",
          }}
        >
          {ANATOMY.steps.map((s, i) => (
            <m.div
              key={s.title}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.07 }}
              style={{ position: "relative", padding: "40px 28px", borderRight: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}
            >
              <p style={{ margin: "0 0 20px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", color: "var(--paper-faint)" }}>{s.n}</p>
              <h3 style={{ margin: "0 0 12px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: 24, color: "var(--paper)" }}>{s.title}</h3>
              <p style={{ margin: 0, fontFamily: "var(--font-sans)", fontSize: 14, lineHeight: 1.55, color: "var(--paper-dim)" }}>{s.body}</p>
            </m.div>
          ))}
        </div>
      </div>
    </section>
  );
}
