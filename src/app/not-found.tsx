// src/app/not-found.tsx
//
// copy.md §10 "404" — final copy already, not a phase-deferred placeholder.
// Nav + Footer render globally from layout.tsx, so this route automatically
// satisfies believability-audit-v2 P0-4 (full nav parity on 404 — Security
// included — not a stripped-down nav). LostAgentDot (the canvas decoration)
// ships in phase-09; this page keeps the calm mono caption + a working
// "back to home" link so the route never dead-ends. Deliberately does NOT
// use PageStub — 404 needs a centered, single-column layout, not PageStub's
// left-aligned hero framing.

import type { Metadata } from "next";
import Link from "next/link";
import { AtmosphereGlow } from "@/components/chrome/AtmosphereGlow";

export const metadata: Metadata = {
  title: "Undiscovered element — Nexsonium",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-8 py-24">
      <AtmosphereGlow variant="cool" className="absolute inset-0" />
      <div className="relative flex max-w-[560px] flex-col items-center gap-6 text-center">
        <p className="mono-label text-paper-faint">ERROR 404 · UNCHARTED</p>
        <h1 className="font-serif text-display">Undiscovered element.</h1>
        <p className="measure text-body-lg text-paper-dim">
          This page isn’t on the table. The navigation above is — or start from the beginning.
        </p>
        <Link
          href="/"
          className="mono-label mt-4 rounded-[2px] border border-hairline px-[22px] py-[11px] text-paper transition-colors duration-[160ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-hairline-active"
        >
          BACK TO HOME
        </Link>
      </div>
    </main>
  );
}
