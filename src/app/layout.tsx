import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nexsonium — The element of autonomous operations",
  description:
    "Nexsonium agents run enterprise workflows end-to-end — planned, executed, and audited across 200+ systems.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
