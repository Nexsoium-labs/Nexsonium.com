// src/components/systems/ScrollFilmMount.tsx
"use client";

import dynamic from "next/dynamic";

// ssr:false is only legal inside a Client Component in the App Router.
// The loading fallback reserves the SAME 400vh on desktop so the chunk mounting
// never shifts layout (belt-and-braces with pinSpacing:false → CLS ~0).
const ScrollFilm = dynamic(() => import("@/components/systems/ScrollFilm"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden
      style={{
        minHeight: "400vh",
        borderTop: "1px solid rgba(232,226,214,0.08)",
      }}
      className="max-md:!min-h-screen" // phones don't reserve 400vh (stacked mode is auto-height)
    />
  ),
});

export default function ScrollFilmMount() {
  return <ScrollFilm />;
}
