// src/app/apple-icon.tsx
import { ImageResponse } from "next/og";
import { loadGoogleFont } from "@/lib/og/load-google-font";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  // Space-separated family name, not "+"-joined — see render.ts's comment
  // for why (the css2 API rejects a literal "+" in the family value).
  const serif = await loadGoogleFont("Instrument Serif", "Nx");
  return new ImageResponse(
    (
      <div
        style={{
          width: "180px",
          height: "180px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#070709",
          border: "3px solid rgba(232,226,214,0.14)",
        }}
      >
        <span
          style={{
            fontFamily: "Instrument Serif",
            fontSize: "104px",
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
