// src/components/sections/home/LogoWall.tsx
//
// Quiet grayscale client row (copy.md §1). Label "RUNNING OPERATIONS AT", 8
// invented enterprise wordmarks (SVG <text>, Instrument Serif, paper-dim) + a 9th
// mono cell "+ 39 MORE IN PRODUCTION". Hairline grid, auto-fit (tokens §8.9);
// stagger fade-up 70ms (tokens §6); brighten to paper on hover. Copy is sourced
// from src/data/home.ts so the client names stay single-authored.

"use client";

import { m } from "motion/react";
import { EASE } from "@/lib/motion/constants";
import { LOGO_WALL } from "@/data/home";

function Wordmark({ name }: { name: string }) {
  return (
    <svg width={160} height={40} viewBox="0 0 180 44" role="img" aria-label={name}>
      <text
        x={90}
        y={28}
        textAnchor="middle"
        fontFamily="var(--font-serif)"
        fontSize={19}
        fill="var(--color-paper-dim)"
      >
        {name}
      </text>
    </svg>
  );
}

export default function LogoWall() {
  return (
    <section
      aria-label="Clients"
      style={{ borderTop: "1px solid var(--color-hairline)" }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "96px 32px" }}>
        <p
          style={{
            margin: "0 0 40px",
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            letterSpacing: "0.2em",
            color: "var(--color-paper-faint)",
          }}
        >
          {LOGO_WALL.label}
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            borderTop: "1px solid var(--color-hairline)",
            borderLeft: "1px solid var(--color-hairline)",
          }}
        >
          {LOGO_WALL.clients.map((name, i) => (
            <m.div
              key={name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.07 }}
              className="logo-cell"
              style={{
                height: 96,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRight: "1px solid var(--color-hairline)",
                borderBottom: "1px solid var(--color-hairline)",
              }}
            >
              <Wordmark name={name} />
            </m.div>
          ))}
          {/* 9th cell — mono, not a wordmark */}
          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 0.8,
              ease: EASE,
              delay: LOGO_WALL.clients.length * 0.07,
            }}
            style={{
              height: 96,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 16px",
              borderRight: "1px solid var(--color-hairline)",
              borderBottom: "1px solid var(--color-hairline)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                letterSpacing: "0.16em",
                color: "var(--color-paper-faint)",
                textAlign: "center",
              }}
            >
              {LOGO_WALL.more}
            </span>
          </m.div>
        </div>
      </div>
    </section>
  );
}
