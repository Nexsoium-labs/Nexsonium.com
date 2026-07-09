// src/app/sitemap.ts
//
// Every path here must exist in design/linkmap.md's 23 content routes.
// Phase-11's QA sweep (scripts/_qa-helpers.mjs enumerateRoutes) fetches
// this file's live /sitemap.xml output and cross-checks it against
// design/linkmap.md, failing loudly on drift — and Task 7 of this phase
// (sitemap-route-gate.mjs) enforces the master plan's literal R2-6
// assertion right now, not just at phase-11.
//
// not-found is deliberately absent — a sitemap must never list an error
// page (src/app/not-found.tsx already sets robots: {index:false,
// follow:false}, Task 1 Step 15). /styleguide is deliberately absent too
// — it's dev-only, 404s in production, and already noindex (phase-01's
// own "PHASE-10 TODO" comment on that file is satisfied here, by
// omission — no edit to phase-01's file needed).

import type { MetadataRoute } from "next";
import { SITE_URL, BLOG_SLUGS, LEGAL_SLUGS } from "@/lib/seo";
import { SOLUTIONS } from "@/data/solutions";
import { CASE_STUDIES } from "@/data/case-studies";

const STATIC_ROUTES = [
  "/",
  "/platform",
  "/solutions",
  "/customers",
  "/pricing",
  "/company",
  "/security",
  "/demo",
  "/blog",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "/blog" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.8,
  }));

  const solutionEntries: MetadataRoute.Sitemap = SOLUTIONS.map((s) => ({
    url: `${SITE_URL}/solutions/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const caseStudyEntries: MetadataRoute.Sitemap = CASE_STUDIES.map((cs) => ({
    url: `${SITE_URL}/customers/${cs.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_SLUGS.map((slug) => ({
    url: `${SITE_URL}/blog/${slug}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  const legalEntries: MetadataRoute.Sitemap = LEGAL_SLUGS.map((doc) => ({
    url: `${SITE_URL}/legal/${doc}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.3,
  }));

  // 9 static + 5 solutions + 3 case studies + 3 blog + 3 legal = 23.
  return [
    ...staticEntries,
    ...solutionEntries,
    ...caseStudyEntries,
    ...blogEntries,
    ...legalEntries,
  ];
}
