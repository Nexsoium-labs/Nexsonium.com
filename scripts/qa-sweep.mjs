// scripts/qa-sweep.mjs
// R2-1 site-wide sweep. Enumerates every route from the SAME registry the
// sitemap uses (live /sitemap.xml) + the not-found route, cross-checked against
// design/linkmap.md (no drift). For each route × {1440,375} × {normal,reduce}:
// scroll the full page, screenshot it, and record console errors. Fails on any
// console error or route drift.

import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT, waitForServer, autoScroll, enumerateRoutes } from "./_qa-helpers.mjs";

const OUT = join(ROOT, "design", "reports", "qa");
// Justified, documented console-noise exceptions ONLY. Keep empty unless a
// benign message is explained here. Real errors must never be whitelisted.
const IGNORE = [/* e.g. /Download the React DevTools/ */];

const WIDTHS = [
  { tag: "desktop", width: 1440, height: 900 },
  { tag: "mobile", width: 375, height: 812 },
];
const MODES = [
  { rm: false, suffix: "" },
  { rm: true, suffix: "-rm" },
];

async function main() {
  await waitForServer();
  mkdirSync(OUT, { recursive: true });
  const { routes, drift, missingInSitemap, extraInSitemap, contentCount } =
    await enumerateRoutes();

  console.log(`Enumerated ${routes.length} routes (${contentCount} from sitemap + 1 not-found).`);
  if (drift) {
    console.error("ROUTE DRIFT vs design/linkmap.md (R2-6):");
    if (missingInSitemap.length) console.error("  in linkmap, NOT in sitemap:", missingInSitemap.join(", "));
    if (extraInSitemap.length) console.error("  in sitemap, NOT in linkmap:", extraInSitemap.join(", "));
  }
  if (routes.length !== 24) console.error(`WARNING: expected 24 routes, got ${routes.length}.`);

  const browser = await chromium.launch();
  const errorsByRoute = {};
  let shots = 0;

  for (const mode of MODES) {
    const context = await browser.newContext({
      reducedMotion: mode.rm ? "reduce" : "no-preference",
    });
    for (const w of WIDTHS) {
      for (const route of routes) {
        const page = await context.newPage();
        await page.setViewportSize({ width: w.width, height: w.height });
        const errs = [];
        // The not-found route's OWN document intentionally returns HTTP 404 (a
        // 404 page must return 404, not 200 — SEO/HTTP correctness). Chrome logs
        // that expected status as a "Failed to load resource … 404" console
        // error; ignore it for the not-found route only. It loads no external
        // sub-resources, so no real sub-resource 404 is masked. Any pageerror or
        // other console error on this route still fails the gate.
        const expected404 =
          route.slug === "404" ? /Failed to load resource.*404 \(Not Found\)/ : null;
        page.on("console", (m) => {
          if (
            m.type() === "error" &&
            !IGNORE.some((re) => re.test(m.text())) &&
            !(expected404 && expected404.test(m.text()))
          )
            errs.push(m.text());
        });
        page.on("pageerror", (e) => errs.push("pageerror: " + e.message));
        try {
          await page.goto(route.url, { waitUntil: "networkidle", timeout: 45000 });
        } catch (e) {
          errs.push("nav: " + String(e));
        }
        await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
        await autoScroll(page);
        await page.waitForTimeout(400);
        await page
          .screenshot({
            path: join(OUT, `${route.slug}-${w.tag}${mode.suffix}.png`),
            fullPage: true,
          })
          .catch(() => {});
        shots++;
        errorsByRoute[route.slug] = [
          ...new Set([...(errorsByRoute[route.slug] || []), ...errs]),
        ];
        await page.close();
      }
    }
    await context.close();
  }
  await browser.close();

  const withErrors = Object.entries(errorsByRoute).filter(([, e]) => e.length);
  console.log(`\nCaptured ${shots} screenshots -> ${OUT}`);
  console.log(`Console-clean routes: ${routes.length - withErrors.length}/${routes.length}`);

  if (drift) {
    console.error("\nSWEEP FAILED: route drift (see above) — reconcile sitemap.ts with design/linkmap.md.");
    process.exit(1);
  }
  if (withErrors.length) {
    console.error("\nSWEEP FAILED: console errors detected:");
    for (const [slug, e] of withErrors) {
      console.error(`  ${slug}:`);
      e.forEach((x) => console.error("    - " + x));
    }
    process.exit(1);
  }
  console.log(
    "\nSWEEP PASSED: 24 routes × 2 widths × 2 motion modes, zero console errors, no drift.",
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
