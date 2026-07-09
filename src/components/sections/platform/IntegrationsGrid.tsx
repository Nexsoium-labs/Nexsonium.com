// src/components/sections/platform/IntegrationsGrid.tsx
"use client";
import { useMemo, useState } from "react";
import { INTEGRATIONS } from "@/data/platform";

function Mark({ name }: { name: string }) {
  const initials = name.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, letterSpacing: "0.04em", color: "var(--paper)" }}>{initials}</span>
  );
}

export function IntegrationsGrid() {
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const list = INTEGRATIONS.connectors;
  const filtered = useMemo(
    () => (q.trim() ? list.filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase())) : list),
    [q, list],
  );

  return (
    <section id="integrations" style={{ padding: "120px 32px", borderBottom: "1px solid var(--hairline)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <p style={{ margin: "0 0 24px", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--paper-faint)" }}>
          <span style={{ color: "var(--aurum)" }}>{INTEGRATIONS.eyebrowIndex}</span> — {INTEGRATIONS.eyebrowLabel}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 24, marginBottom: 48 }}>
          <h2 style={{ margin: 0, fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.08, letterSpacing: "-0.015em", color: "var(--paper)", maxWidth: 520, textWrap: "balance" }}>
            {INTEGRATIONS.h2}
          </h2>
          <div style={{ flex: "0 1 320px", width: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", background: "var(--ink-2)", border: `1px solid ${focused ? "var(--hairline-strong)" : "var(--hairline)"}`, borderRadius: 2, transition: "border-color 160ms ease" }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden><circle cx="6" cy="6" r="4.5" stroke="var(--paper-faint)" strokeWidth="1.2" /><path d="M9.5 9.5 L13 13" stroke="var(--paper-faint)" strokeWidth="1.2" strokeLinecap="round" /></svg>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                type="text"
                placeholder={INTEGRATIONS.searchPlaceholder}
                aria-label="Search connectors"
                style={{ flex: 1, minWidth: 0, background: "transparent", border: "none", outline: "none", color: "var(--paper)", fontFamily: "var(--font-mono)", fontSize: 13 }}
              />
            </div>
          </div>
        </div>

        {filtered.length > 0 ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 1, background: "var(--hairline)", border: "1px solid var(--hairline)" }}>
              {filtered.map((c) => (
                <div key={c.name} className="nx-conn" tabIndex={0} style={{ position: "relative", background: "var(--ink-0)", padding: "24px 20px", minHeight: 96, display: "flex", flexDirection: "column", justifyContent: "space-between", outline: "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 30, height: 30, display: "inline-flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--hairline-strong)" }}><Mark name={c.name} /></span>
                  </div>
                  <div>
                    <div style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--paper)" }}>{c.name}</div>
                    <div className="nx-conn-does" style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, letterSpacing: "0.04em", color: "var(--paper-faint)", marginTop: 4, opacity: 0, maxHeight: 0, transition: "opacity 200ms ease, max-height 200ms ease" }}>
                      {c.does}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p style={{ margin: "28px 0 0", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.16em", color: "var(--paper-faint)" }}>
              {q.trim() ? `SHOWING ${filtered.length} OF 214 CONNECTORS` : INTEGRATIONS.count}
            </p>
          </>
        ) : (
          <div style={{ border: "1px solid var(--hairline)", background: "var(--ink-1)", padding: "56px 40px", textAlign: "center" }}>
            <p style={{ margin: "0 0 12px", fontFamily: "var(--font-serif)", fontWeight: 400, fontSize: 24, color: "var(--paper)" }}>{INTEGRATIONS.emptyTitle}</p>
            <p style={{ margin: "0 0 24px", fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--paper-dim)" }}>{INTEGRATIONS.emptyBody}</p>
            <a href="/demo" style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.16em", color: "var(--paper)", borderBottom: "1px solid var(--hairline-strong)", paddingBottom: 3, textDecoration: "none", whiteSpace: "nowrap" }}>
              {INTEGRATIONS.emptyCta}
            </a>
          </div>
        )}
      </div>
      <style>{`
        .nx-conn:hover .nx-conn-does, .nx-conn:focus-visible .nx-conn-does { opacity: 1; max-height: 40px; }
        .nx-conn:hover, .nx-conn:focus-visible { background: var(--ink-1) !important; }
      `}</style>
    </section>
  );
}
