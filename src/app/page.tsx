// src/app/page.tsx
import type { Metadata } from "next";
import { PageStub } from "@/components/chrome/PageStub";

export const metadata: Metadata = {
  title: "Nexsonium — The element of autonomous operations",
};

export default function HomePage() {
  return (
    <PageStub
      index="Nx"
      eyebrow="ENTERPRISE AI AGENTS"
      h1={
        <>
          The element of <em className="italic">autonomous</em> operations.
        </>
      }
      sub="Nexsonium agents run enterprise workflows end-to-end — planned, executed, and audited across 200+ systems. In production at 47 of the world’s largest operators."
      phaseNote="Phases 03–05 build the full hero, scroll film, and proof sections."
    />
  );
}
