// src/lib/fonts.ts
//
// tokens.md §2 — the three locked type families, loaded via next/font/google
// so the shipped site never depends on the export's Base64-embedded fonts.
// display: "swap" avoids invisible text during load (FOIT). Each font's
// `variable` becomes a CSS custom property set on <html> in layout.tsx
// (Task 15), which globals.css then wires into the Tailwind @theme via
// `@theme inline` (Task 3).

import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google";

export const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument-serif",
});

export const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-instrument-sans",
});

export const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-ibm-plex-mono",
});
