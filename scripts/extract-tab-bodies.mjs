// scripts/extract-tab-bodies.mjs
// Drives the Blog-Post essay switcher and the Legal doc switcher, capturing
// each tab's body verbatim. Tabs are located by their KNOWN label text
// (from design/copy.md), so no brittle DOM-internal selectors are needed.
//
// Prereq:  npx playwright install chromium   (already done in Task 7)
// Run:     npm run extract:bodies

import { chromium } from "playwright";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const EXPORT_DIR = join(ROOT, "export");
const OUT = join(ROOT, "design", "reference");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const JOBS = [
  {
    file: "Nexsonium - Blog Post.html",
    dir: "blog-post",
    tabs: [
      { slug: "the-audit-is-the-product", label: "The audit is the product" },
      { slug: "why-we-bill-on-runs-not-seats", label: "Why we bill on runs" },
      { slug: "the-60-ceiling", label: "The 60% ceiling" },
    ],
  },
  {
    file: "Nexsonium - Legal.html",
    dir: "legal",
    tabs: [
      { slug: "privacy", label: "Privacy Policy" },
      { slug: "terms", label: "Terms of Service" },
      { slug: "dpa", label: "Data Processing" },
    ],
  },
];

// Resolve a clickable tab control by its POSITION in the switcher. Both the
// Legal (aria-label="Legal document") and Blog-Post (aria-label="Essay")
// switchers render exactly one `<button>` per tab inside a `role="tablist"`,
// in linkmap order (privacy/terms/dpa · audit/runs/ceiling). Clicking the Nth
// button is deterministic — no label matching, so short caps labels like "DPA"
// vs. the verbose copy.md name can't cause a miss (the bug this replaces).
async function findTab(page, index) {
  const loc = page.locator('[role="tablist"] button').nth(index);
  if (await loc.count()) return loc;
  return null;
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 2200 },
  });
  const page = await context.newPage();
  const warnings = [];

  for (const job of JOBS) {
    const url = pathToFileURL(join(EXPORT_DIR, job.file)).href;
    await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await sleep(2000);
    await mkdir(join(OUT, job.dir), { recursive: true });

    for (let i = 0; i < job.tabs.length; i++) {
      const tab = job.tabs[i];
      const control = await findTab(page, i);
      if (control) {
        await control.click({ timeout: 5000 }).catch(() => {});
        await sleep(900);
      } else {
        warnings.push(
          `${job.dir}/${tab.slug}: tab #${i} ("${tab.label}") NOT FOUND`,
        );
      }
      // Serialize the main article/body of the now-active tab.
      const body = await page.evaluate(() => {
        const el =
          document.querySelector("article") ||
          document.querySelector("main") ||
          document.body;
        return { html: el.outerHTML, text: el.innerText };
      });
      await writeFile(join(OUT, job.dir, `${tab.slug}.html`), body.html, "utf8");
      await writeFile(join(OUT, job.dir, `${tab.slug}.txt`), body.text, "utf8");
      console.log(`  ${job.dir}/${tab.slug}: ${body.text.length} chars`);
    }
  }

  await browser.close();
  if (warnings.length) {
    console.warn("\nWARNINGS (report to boss):");
    for (const w of warnings) console.warn("  - " + w);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
