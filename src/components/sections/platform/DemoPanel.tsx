// src/components/sections/platform/DemoPanel.tsx
"use client";
import { AtmosphereGlow } from "@/components/chrome/AtmosphereGlow";
import { DEMO_PANEL } from "@/data/platform";

export function DemoPanel() {
  return (
    <section style={{ position: "relative", overflow: "hidden", padding: "140px 32px 160px" }}>
      <AtmosphereGlow variant="cool" />
      <div style={{ position: "relative", maxWidth: 1200, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 72, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 380px" }}>
          <h2 style={{ margin: "0 0 20px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.08, letterSpacing: "-0.015em", color: "var(--paper)", textWrap: "balance" }}>
            {DEMO_PANEL.h2}
          </h2>
          <p style={{ margin: 0, maxWidth: 400, fontFamily: "var(--font-sans)", fontSize: 16, lineHeight: 1.6, color: "var(--paper-dim)" }}>
            {DEMO_PANEL.body}
          </p>
        </div>
        <div style={{ flex: "0 0 auto" }}>
          <a
            href={DEMO_PANEL.href}
            style={{ display: "inline-block", fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.16em", color: "var(--ink-0)", background: "var(--paper)", borderRadius: 2, padding: "16px 28px", textDecoration: "none" }}
          >
            {DEMO_PANEL.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
