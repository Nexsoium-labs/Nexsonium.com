// scripts/verify-pricing-demo-fidelity.mjs
// Fidelity capture for /pricing and /demo (phase-07 exit gate). Captures
// both routes at both breakpoints with prefers-reduced-motion emulated and
// every scroll-reveal + FAQ item settled, so the PNGs are directly
// comparable to the phase-00 baselines (design/reference/pricing/,
// design/reference/demo/).
//
// Usage:
//   npm run build && npm run start   (in one terminal, leave running)
//   node scripts/verify-pricing-demo-fidelity.mjs   (in a second terminal)
//
// NOT RUN by the phase-07 worker that authored this file: running it
// requires `npm run build` + `npm run start` (a dev/prod server on a
// port), both of which are outside this worker's permitted scope. Boss or
// a follow-up verification pass should run this against a live build.

import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 375, height: 812 },
];

const ROUTES = [
  { path: '/pricing', slug: 'pricing' },
  { path: '/demo', slug: 'demo' },
];

async function settle(page) {
  await page.evaluate(async () => {
    const targets = document.querySelectorAll('[data-reveal], [data-lines]');
    for (const el of Array.from(targets)) {
      el.scrollIntoView({ block: 'center' });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1000);
}

async function run() {
  const browser = await chromium.launch();

  for (const route of ROUTES) {
    const outDir = path.join(ROOT, 'design', 'reference', route.slug, 'phase-07-compare');
    await mkdir(outDir, { recursive: true });

    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        reducedMotion: 'reduce',
        deviceScaleFactor: 2,
      });
      const page = await context.newPage();
      await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await settle(page);

      const outPath = path.join(outDir, `${route.slug}-${viewport.name}-full.png`);
      await page.screenshot({ path: outPath, fullPage: true });
      console.log(`Captured ${outPath}`);

      await context.close();
    }
  }

  await browser.close();
  console.log('\nCompare each pair against its phase-00 baseline:');
  console.log('  design/reference/pricing/{desktop,mobile}.png');
  console.log('  design/reference/demo/{desktop,mobile}.png');
  console.log('\nWalk the Task 18 Step 3 checklist against each pair.');
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
