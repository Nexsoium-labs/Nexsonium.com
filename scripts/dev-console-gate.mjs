// Dev-mode console-error crawl across all 24 routes.
// Purpose: the LazyMotion `strict` violation only throws in development
// (production strips the check), so a production build passing proves nothing
// about it. This visits every route in dev and fails on any console error or
// pageerror.
import { chromium } from "playwright";

const ORIGIN = process.env.ORIGIN || "http://localhost:3000";

const ROUTES = [
  "/",
  "/platform",
  "/solutions",
  "/solutions/finance",
  "/solutions/healthcare",
  "/solutions/energy",
  "/solutions/logistics",
  "/solutions/insurance",
  "/customers",
  "/customers/castellan-energy",
  "/customers/marren-health",
  "/customers/arclight-logistics",
  "/pricing",
  "/company",
  "/security",
  "/demo",
  "/blog",
  "/blog/the-audit-is-the-product",
  "/blog/why-we-bill-on-runs-not-seats",
  "/blog/the-60-ceiling",
  "/legal/privacy",
  "/legal/terms",
  "/legal/dpa",
  "/this-route-does-not-exist-404-probe",
];

// Known-benign noise we do not want to fail the gate on.
const IGNORE = [
  /Download the React DevTools/i,
  /Fast Refresh/i,
  /\[Fast Refresh\]/i,
  /favicon\.ico/i,
];

// The 404 probe deliberately requests a missing route, and the browser reports
// that intended 404 as a console error. Expected there, and only there.
const EXPECTED_404_NOISE = /Failed to load resource.*404/i;

const isNoise = (t, { is404Probe } = {}) =>
  IGNORE.some((re) => re.test(t)) || (is404Probe && EXPECTED_404_NOISE.test(t));

const results = [];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

for (const route of ROUTES) {
  const errors = [];
  const is404Probe = route.includes("404-probe");
  const onConsole = (msg) => {
    if (msg.type() === "error" && !isNoise(msg.text(), { is404Probe }))
      errors.push(`console: ${msg.text()}`);
  };
  const onPageError = (err) => {
    const t = String(err?.message ?? err);
    if (!isNoise(t, { is404Probe })) errors.push(`pageerror: ${t}`);
  };
  page.on("console", onConsole);
  page.on("pageerror", onPageError);

  let status = 0;
  try {
    const resp = await page.goto(ORIGIN + route, { waitUntil: "networkidle", timeout: 45000 });
    status = resp ? resp.status() : 0;
    // let client components mount + effects run (this is where strict-mode throws)
    await page.waitForTimeout(1200);
  } catch (e) {
    errors.push(`navigation: ${String(e?.message ?? e)}`);
  }

  page.off("console", onConsole);
  page.off("pageerror", onPageError);

  const statusOk = is404Probe ? status === 404 : status === 200;
  results.push({ route, status, statusOk, errors });
}

await browser.close();

let failed = 0;
for (const r of results) {
  const bad = !r.statusOk || r.errors.length > 0;
  if (bad) failed++;
  const mark = bad ? "FAIL" : "ok  ";
  console.log(`${mark} ${String(r.status).padEnd(4)} ${r.route}`);
  for (const e of r.errors) console.log(`       ↳ ${e}`);
}

console.log(
  `\n${failed === 0 ? "PASS" : "FAIL"} — dev console crawl: ${results.length - failed}/${results.length} routes clean (HTTP + zero console errors).`
);
process.exit(failed === 0 ? 0 : 1);
