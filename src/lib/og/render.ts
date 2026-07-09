// src/lib/og/render.ts
import { ImageResponse } from "next/og";
import { loadGoogleFont } from "./load-google-font";
import { ogTemplate, type OgTemplateProps } from "./og-template";

export const OG_SIZE = { width: 1200, height: 630 } as const;

// Family names use a literal space ("Instrument Serif"), not a "+"-joined
// slug ("Instrument+Serif") — verified against the live css2 API: a real
// space is what URLSearchParams correctly percent-encodes to "+" in the
// query string (the encoding Google's API expects); a literal "+"
// character in the value gets escaped to "%2B" instead, which the API
// rejects with "400: Invalid selector ... familyName can only contain
// alphanumeric/space characters".
export async function renderOgImage({ eyebrow, title }: OgTemplateProps) {
  const [serif, mono] = await Promise.all([
    loadGoogleFont("Instrument Serif", title),
    loadGoogleFont(
      "IBM Plex Mono",
      `${eyebrow} NEXSONIUM · AUTONOMOUS OPERATIONS`,
    ),
  ]);
  return new ImageResponse(ogTemplate({ eyebrow, title }), {
    ...OG_SIZE,
    fonts: [
      { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
      { name: "IBM Plex Mono", data: mono, style: "normal", weight: 400 },
    ],
  });
}
