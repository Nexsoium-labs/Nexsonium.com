// scripts/_qa-helpers.mjs
// Shared helpers for the phase-11 QA harness. Pure module — importing it does
// nothing until a function is called. BASE_URL points at the running PRODUCTION
// server (npm run build && npm run start) — never the dev server.

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Poll the server root until it answers; throw a clear message if it never does.
export async function waitForServer(base = BASE_URL, tries = 60) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(base + "/", { redirect: "manual" });
      if (res.status > 0) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(
    `Server not reachable at ${base} after ${tries}s. In a separate terminal run: npm run build && npm run start`,
  );
}

// "/" -> "home"; "/customers/castellan-energy" -> "customers-castellan-energy"
export function routeToSlug(pathname) {
  if (pathname === "/" || pathname === "") return "home";
  return pathname.replace(/^\//, "").replace(/\/$/, "").replace(/\//g, "-");
}

// Scroll top -> bottom -> top so IntersectionObserver reveals, count-ups, and
// pinned ScrollFilm chapters all render before a screenshot / measurement.
export async function autoScroll(page, step = 800, pause = 120) {
  await page.evaluate(
    async ({ step, pause }) => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const max = () =>
        Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      for (let y = 0; y < max(); y += step) {
        window.scrollTo(0, y);
        await sleep(pause);
      }
      window.scrollTo(0, max());
      await sleep(pause);
      window.scrollTo(0, 0);
      await sleep(pause);
    },
    { step, pause },
  );
}

// Enumerate routes from the SAME registry the sitemap uses (no drift, R2-6).
// Content routes come from the live /sitemap.xml (phase-10). The not-found route
// is appended (a sitemap never lists it). The result is cross-checked against
// design/linkmap.md; any mismatch sets drift=true so the sweep fails loudly.
export async function enumerateRoutes(base = BASE_URL) {
  const xml = await (await fetch(base + "/sitemap.xml")).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const contentPaths = [
    ...new Set(
      locs.map((u) => {
        try {
          return new URL(u).pathname.replace(/\/$/, "") || "/";
        } catch {
          return u;
        }
      }),
    ),
  ].sort();

  // linkmap.md cross-check: every backtick-wrapped path starting with "/".
  let linkmapPaths = [];
  try {
    const md = readFileSync(resolve(ROOT, "design", "linkmap.md"), "utf8");
    linkmapPaths = [
      ...new Set(
        [...md.matchAll(/`(\/[^`#]*)`/g)].map((m) => m[1].replace(/\/$/, "") || "/"),
      ),
    ]
      .filter((p) => !p.includes(" "))
      .sort();
  } catch {
    /* linkmap optional at runtime; drift check just skipped if absent */
  }

  const sitemapSet = new Set(contentPaths.map((p) => p || "/"));
  const linkmapSet = new Set(linkmapPaths);
  const missingInSitemap = [...linkmapSet].filter(
    (p) => p !== "/" && !sitemapSet.has(p),
  );
  const extraInSitemap = [...sitemapSet].filter(
    (p) => p !== "/" && !linkmapSet.has(p),
  );
  const drift =
    linkmapPaths.length > 0 &&
    (missingInSitemap.length > 0 || extraInSitemap.length > 0);

  const routes = contentPaths.map((p) => ({
    pathname: p || "/",
    slug: routeToSlug(p || "/"),
    url: base + (p === "/" ? "/" : p),
  }));
  // The one route no sitemap contains — visited via a guaranteed-missing URL.
  routes.push({
    pathname: "__not_found__",
    slug: "404",
    url: base + "/__nx_missing_route__",
    notFound: true,
  });

  return {
    routes,
    drift,
    missingInSitemap,
    extraInSitemap,
    contentCount: contentPaths.length,
  };
}
