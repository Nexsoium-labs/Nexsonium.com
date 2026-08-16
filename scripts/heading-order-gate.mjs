// scripts/heading-order-gate.mjs
//
// Static heading-order check across ALL routes. The axe a11y gate
// (scripts/a11y-audit.mjs) only samples 7 interactive surfaces, so a heading
// level skip on a templated route it does not visit ships unnoticed — exactly
// how the /solutions/[slug] h1->h3 skip survived. This fetches every route from
// a running production server and asserts no heading level is skipped.
//
// Run: npm run qa:headings   (needs a server on BASE_URL, default :3000)

import { BASE_URL, waitForServer } from "./_qa-helpers.mjs";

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
];

/** Pull heading levels in document order from raw HTML. */
function headingLevels(html) {
  const out = [];
  const re = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const text = m[2]
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
    out.push({ level: Number(m[1]), text });
  }
  return out;
}

await waitForServer(BASE_URL);

let failures = 0;
let checked = 0;

for (const route of ROUTES) {
  const res = await fetch(BASE_URL + route);
  if (!res.ok) {
    console.log(`FAIL ${route} — HTTP ${res.status}`);
    failures++;
    continue;
  }
  const headings = headingLevels(await res.text());
  checked++;

  const problems = [];

  if (headings.length === 0) {
    problems.push("no headings at all");
  } else {
    const h1s = headings.filter((h) => h.level === 1);
    if (h1s.length === 0) problems.push("no h1");
    if (h1s.length > 1) problems.push(`${h1s.length} h1s (expected exactly 1)`);

    // A level may only increase by one step at a time.
    for (let i = 1; i < headings.length; i++) {
      const prev = headings[i - 1];
      const cur = headings[i];
      if (cur.level > prev.level + 1) {
        problems.push(
          `h${prev.level} -> h${cur.level} skip at "${cur.text}"`,
        );
      }
    }
  }

  if (problems.length > 0) {
    failures++;
    console.log(`FAIL ${route}`);
    for (const p of problems) console.log(`       ↳ ${p}`);
  } else {
    console.log(`ok   ${route}  (${headings.length} headings)`);
  }
}

console.log(
  `\n${failures === 0 ? "PASS" : "FAIL"} — heading-order gate: ${checked - failures}/${checked} routes with valid heading hierarchy.`,
);
process.exit(failures === 0 ? 0 : 1);
