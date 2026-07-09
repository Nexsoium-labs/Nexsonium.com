// src/app/icon.tsx
//
// tokens.md §7's "Nav variant: border + Nx only, 34px" rule, rendered at
// favicon size. Full-tile fine print (atomic number, mass, mono captions)
// is illegible this small — this simplified recipe is the correct read of
// "favicon suite from the Nx tile", not a scaled-down full tile.

import { ImageResponse } from "next/og";
import { loadGoogleFont } from "@/lib/og/load-google-font";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default async function Icon() {
  // Space-separated family name, not "+"-joined — see render.ts's comment
  // for why (the css2 API rejects a literal "+" in the family value).
  const serif = await loadGoogleFont("Instrument Serif", "Nx");
  return new ImageResponse(
    (
      <div
        style={{
          width: "32px",
          height: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#070709",
          border: "1px solid rgba(232,226,214,0.14)",
        }}
      >
        <span
          style={{
            fontFamily: "Instrument Serif",
            fontSize: "20px",
            color: "#E9E4D8",
          }}
        >
          Nx
        </span>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
      ],
    },
  );
}
