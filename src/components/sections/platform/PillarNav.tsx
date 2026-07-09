// src/components/sections/platform/PillarNav.tsx
"use client";
import { useEffect, useState } from "react";
import { PILLARS } from "@/data/platform";

export function PillarNav() {
  const [activeId, setActiveId] = useState<string>(PILLARS[0]!.id);

  useEffect(() => {
    const targets = PILLARS.map((p) => document.getElementById(p.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <nav
      aria-label="Platform pillars"
      style={{
        position: "sticky", top: 64, zIndex: 20, background: "color-mix(in oklab, var(--ink-0) 86%, transparent)",
        backdropFilter: "blur(8px)", borderBottom: "1px solid var(--hairline)",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 32px", display: "flex", gap: "clamp(16px, 3vw, 40px)", overflowX: "auto" }}>
        {PILLARS.map((p) => {
          const on = p.id === activeId;
          return (
            <a
              key={p.id}
              href={`#${p.id}`}
              style={{
                fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", whiteSpace: "nowrap",
                color: on ? "var(--paper)" : "var(--paper-faint)", textDecoration: "none",
                padding: "18px 0", borderBottom: `1px solid ${on ? "var(--hairline-strong)" : "transparent"}`,
                transition: "color 160ms ease, border-color 160ms ease",
              }}
            >
              {p.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
