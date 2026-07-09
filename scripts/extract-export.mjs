// scripts/extract-export.mjs
// Phase-00 fidelity baseline capture.
// For each locked export HTML: open via file:// (spaces auto-encoded by
// pathToFileURL), wait for the client React bundle to hydrate + fonts.ready
// + a 2s bundler-unpack settle, serialize the REAL rendered DOM, and capture
// full-page PNGs at 1440x900 and 375x812.
//
// Prereq:  npx playwright install chromium
// Run:     npm run extract

import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const EXPORT_DIR = join(ROOT, "export");
const OUT_DIR = join(ROOT, "design", "reference");

// export HTML filename -> reference slug (13 pages)
const PAGES = [
  ["Nexsonium - Home.html", "home"],
  ["Nexsonium - Product.html", "platform"],
  ["Nexsonium - Solutions.html", "solutions"],
  ["Nexsonium - Customers.html", "customers"],
  ["Nexsonium - Case Study.html", "case-study"],
  ["Nexsonium - Pricing.html", "pricing"],
  ["Nexsonium - Company.html", "company"],
  ["Nexsonium - Security.html", "security"],
  ["Nexsonium - Demo.html", "demo"],
  ["Nexsonium - Blog.html", "blog"],
  ["Nexsonium - Blog Post.html", "blog-post"],
  ["Nexsonium - Legal.html", "legal"],
  ["Nexsonium - 404.html", "404"],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const browser = await chromium.launch();
  let ok = 0;
  const failures = [];

  for (const [file, slug] of PAGES) {
    const outDir = join(OUT_DIR, slug);
    await mkdir(outDir, { recursive: true });

    const url = pathToFileURL(join(EXPORT_DIR, file)).href; // file:///C:/.../Nexsonium%20-%20Home.html

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
      // wait for React to mount real content (all pages have an <h1>)
      await page
        .waitForSelector("h1, main, [id='root'] *", { timeout: 30000 })
        .catch(() => {});
      await page.evaluate(() => document.fonts.ready);
      await sleep(2000); // bundler-unpack / entry-animation settle

      // 1. serialize the rendered DOM (desktop viewport)
      const html = await page.evaluate(
        () => document.documentElement.outerHTML,
      );
      await writeFile(
        join(outDir, "dom.html"),
        "<!doctype html>\n" + html,
        "utf8",
      );

      // 2. desktop screenshot @ 1440x900
      await page.screenshot({
        path: join(outDir, "desktop.png"),
        fullPage: true,
      });

      // 3. mobile screenshot @ 375x812 (reuse the hydrated page)
      await page.setViewportSize({ width: 375, height: 812 });
      await page.evaluate(() => document.fonts.ready);
      await sleep(1500);
      await page.screenshot({
        path: join(outDir, "mobile.png"),
        fullPage: true,
      });

      ok += 1;
      console.log(`  ok   ${slug.padEnd(12)} <- ${file}`);
    } catch (err) {
      failures.push([slug, String(err)]);
      console.error(`FAIL  ${slug.padEnd(12)} <- ${file}\n      ${err}`);
    } finally {
      await context.close();
    }
  }

  await browser.close();
  console.log(`\n${ok}/${PAGES.length} pages captured -> ${OUT_DIR}`);

  if (failures.length) {
    console.error(`\n${failures.length} FAILED — STOP and report:`);
    for (const [slug, e] of failures) console.error(`  - ${slug}: ${e}`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
