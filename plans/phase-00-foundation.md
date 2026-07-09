# Phase 00 — Foundation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans

**Goal:** Stand up the NEXSONIUM repository — git + a manually-scaffolded Next.js 15 / TS-strict / Tailwind-v4 app that builds green inside the space-containing Windows path — and freeze the design baseline (13 reference DOMs, 26 screenshots, 24-route linkmap, 4 ADRs, and a v1.2 copy addendum with verbatim legal + blog bodies) before a single UI component is written.

**Architecture:** Phase-00 builds no product UI; it establishes the repository and the immutable design law that every later phase ports against. It scaffolds Next.js 15 (App Router) manually at the repo root — because `create-next-app` refuses a non-empty directory (`export/` already lives there) — and proves the Tailwind-v4 + lightningcss toolchain compiles in the `"COMPANY WEBSITE"` path **first, before anything else**. It then captures the locked `export/` design into `design/reference/` (real rendered DOM + 1440px/375px PNGs), registers all 24 routes, records four architecture decisions, and extracts the tab-switcher-hidden legal + blog bodies into a changelog'd `copy.md` v1.2 addendum so `copy.md` stays the single source of truth.

**Tech Stack:** Next.js 15.3.5 (App Router) · React 19.1 · TypeScript 5.8 (`strict` + `noUncheckedIndexedAccess`) · Tailwind v4.1 (CSS-first `@theme`, `@tailwindcss/postcss`, no config file) · zod 3.25 · Playwright 1.53 (baseline capture) · ESLint 9 flat config (`eslint-config-next`) · Node ≥ 20.

**Labour:** Sonnet 5 builds every task. Boss (Fable) reviews each diff and runs **all** git commands. Workers NEVER run git.

**Working directory (every command runs here):**
```powershell
Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
```

**Global conventions for this plan**
- Every PowerShell command double-quotes any path containing `COMPANY WEBSITE`.
- `export/` is immutable — never edited, never moved. Everything new lands at the repo root or under `design/`, `scripts/`, `src/`, `plans/`, `public/`.
- Pinned versions below are a verified-compatible set (Next 15.3 + Tailwind 4.1 + React 19.1, the create-next-app mid-2025 combo). If `npm install` reports a version-not-found, run `npm view <pkg> versions` and pick the nearest patch within the same minor — do not change majors.

---

## Task 1 — Repository bootstrap (git init + .gitignore)

**Files:** `.gitignore`

- [ ] **BOSS runs** `git init` (workers never run git):
  ```powershell
  Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  git init -b main
  git config core.autocrlf true
  ```
  Expected: `Initialized empty Git repository in .../COMPANY WEBSITE/.git/`
- [ ] **WORKER authors** `.gitignore` with exactly this content:
  ```gitignore
  # dependencies
  /node_modules
  /.pnp
  .pnp.*
  .yarn/*

  # next.js
  /.next/
  /out/
  /build

  # misc
  .DS_Store
  *.pem

  # debug logs
  npm-debug.log*
  yarn-debug.log*
  yarn-error.log*
  .pnpm-debug.log*

  # env files (never commit secrets)
  .env
  .env.*
  !.env.example

  # typescript
  *.tsbuildinfo
  next-env.d.ts

  # playwright
  /playwright-report/
  /test-results/
  /blob-report/
  /.cache/
  # NOTE: we DO NOT install a browser into the repo; `npx playwright install`
  # writes to the user cache, not here — nothing to ignore for that.

  # editors
  .vscode/*
  !.vscode/extensions.json
  .idea/

  # ---------------------------------------------------------------------------
  # DELIBERATELY NOT IGNORED — the fidelity baseline is committed on purpose:
  #   design/reference/**/dom.html   (13 rendered DOMs)
  #   design/reference/**/*.png      (26 baseline screenshots)
  #   export/**                      (the locked originals)
  # Tradeoff (recorded): the 26 PNGs add ~15-40 MB to the repo. Accepted — they
  # are the pixel-truth every later phase diffs against; a baseline that can
  # drift or vanish is worthless. If repo size becomes a problem, move PNGs to
  # Git LFS in a later phase — never delete them.
  # ---------------------------------------------------------------------------
  ```
- [ ] Verify the guard is not over-broad:
  ```powershell
  git check-ignore -v "design\reference\home\desktop.png"
  ```
  Expected: **no output** and exit code 1 (the PNG is NOT ignored). If it prints a match, the `.gitignore` is wrong — fix before proceeding.

---

## Task 2 — Manual Next.js 15 + TS-strict + Tailwind-v4 scaffold

**Files:** `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `.env.example`

Do NOT run `create-next-app` — the directory is non-empty (`export/` present); it would abort. Author every file by hand.

- [ ] `package.json`:
  ```json
  {
    "name": "nexsonium-web",
    "version": "0.1.0",
    "private": true,
    "scripts": {
      "dev": "next dev",
      "build": "next build",
      "start": "next start",
      "lint": "next lint",
      "typecheck": "tsc --noEmit",
      "extract": "node scripts/extract-export.mjs",
      "extract:bodies": "node scripts/extract-tab-bodies.mjs"
    },
    "dependencies": {
      "next": "15.3.5",
      "react": "19.1.0",
      "react-dom": "19.1.0",
      "zod": "3.25.67"
    },
    "devDependencies": {
      "@eslint/eslintrc": "3.3.1",
      "@tailwindcss/postcss": "4.1.11",
      "@types/node": "22.15.30",
      "@types/react": "19.1.8",
      "@types/react-dom": "19.1.6",
      "eslint": "9.30.0",
      "eslint-config-next": "15.3.5",
      "playwright": "1.53.1",
      "tailwindcss": "4.1.11",
      "typescript": "5.8.3"
    }
  }
  ```
- [ ] `tsconfig.json` (strict + `noUncheckedIndexedAccess`):
  ```json
  {
    "compilerOptions": {
      "target": "ES2022",
      "lib": ["dom", "dom.iterable", "esnext"],
      "allowJs": true,
      "skipLibCheck": true,
      "strict": true,
      "noUncheckedIndexedAccess": true,
      "noUnusedLocals": true,
      "noUnusedParameters": true,
      "noFallthroughCasesInSwitch": true,
      "noEmit": true,
      "esModuleInterop": true,
      "module": "esnext",
      "moduleResolution": "bundler",
      "resolveJsonModule": true,
      "isolatedModules": true,
      "verbatimModuleSyntax": true,
      "jsx": "preserve",
      "incremental": true,
      "plugins": [{ "name": "next" }],
      "paths": { "@/*": ["./src/*"] }
    },
    "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
    "exclude": ["node_modules", "export", "design/reference"]
  }
  ```
  > `export/` and `design/reference/` are excluded so TS never tries to parse the 490 KB bundler HTML or captured DOMs.
- [ ] `next.config.ts`:
  ```ts
  import type { NextConfig } from "next";

  const nextConfig: NextConfig = {
    reactStrictMode: true,
    typescript: {
      // TS strict IS enforced during build — we want the type gate.
      ignoreBuildErrors: false,
    },
    eslint: {
      // Phase-00 ONLY: skip lint DURING build so the critical build gate
      // (Task 3) isolates the Tailwind-v4/lightningcss-on-a-spaced-path risk
      // and cannot be muddied by a lint-config issue. Lint still runs via
      // `npm run lint`. Phase-01 flips this to false.
      ignoreDuringBuilds: true,
    },
  };

  export default nextConfig;
  ```
- [ ] `postcss.config.mjs` (Tailwind v4 uses the PostCSS plugin, no `tailwind.config`):
  ```js
  const config = {
    plugins: {
      "@tailwindcss/postcss": {},
    },
  };

  export default config;
  ```
- [ ] `eslint.config.mjs` (ESLint 9 flat config via FlatCompat — the canonical create-next-app 15 shape):
  ```js
  import { dirname } from "path";
  import { fileURLToPath } from "url";
  import { FlatCompat } from "@eslint/eslintrc";

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);

  const compat = new FlatCompat({
    baseDirectory: __dirname,
  });

  const eslintConfig = [
    ...compat.extends("next/core-web-vitals", "next/typescript"),
    {
      ignores: ["export/**", "design/reference/**", ".next/**", "out/**"],
    },
  ];

  export default eslintConfig;
  ```
- [ ] `src/app/globals.css` (Tailwind entry + `@theme` token canary — the smallest thing that proves the token pipeline compiles):
  ```css
  @import "tailwindcss";

  /* Phase-00 canary only. Phase-01 replaces this @theme block with the full
     tokens.md v1.1 pipeline (all Ink/Paper/Aurum/Signal vars + @utility). */
  @theme {
    --color-ink-0: #070709;
    --color-paper: #e9e4d8;
    --color-aurum: #c9a961;
  }

  html,
  body {
    background-color: var(--color-ink-0);
    color: var(--color-paper);
  }

  /* Token canary: proves @theme CSS vars resolve at build time. */
  .token-canary {
    border: 1px solid rgba(232, 226, 214, 0.08);
  }
  .token-canary strong {
    color: var(--color-aurum);
  }
  ```
- [ ] `src/app/layout.tsx`:
  ```tsx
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
  ```
- [ ] `src/app/page.tsx` (uses a built-in Tailwind utility `p-6`/`text-2xl` AND the custom `.token-canary` class → proves both utility generation and `@theme` vars):
  ```tsx
  export default function Home() {
    return (
      <main className="token-canary p-6">
        <p className="text-2xl">
          NEXSONIUM scaffold online — <strong>Nx</strong> token canary.
        </p>
      </main>
    );
  }
  ```
- [ ] `.env.example` (committed; real `.env*` is gitignored):
  ```dotenv
  # Copy to .env.local and fill in during phase-07 (Supabase is wired live then).
  # Both are SERVER-ONLY (used in the demo server action) — never NEXT_PUBLIC_,
  # so the service-role key is never exposed to the client bundle.
  # SUPABASE_URL=
  # SUPABASE_SERVICE_ROLE_KEY=
  ```
- [ ] Do NOT author `next-env.d.ts` — `next build` generates it (and it is gitignored).

---

## Task 3 — CRITICAL BUILD GATE (do this before any other work)

**Files:** none authored — this is a verification gate.

This is the single highest-risk step in the whole project: Tailwind v4 pulls the native `lightningcss` binary, and the repo path contains a space (`COMPANY WEBSITE`). If it is going to break, it breaks here — before we invest in components.

- [ ] Install dependencies:
  ```powershell
  Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  npm install
  ```
  Expected: `added N packages` with no `ERESOLVE` or native-build errors.
- [ ] **The gate** — production build must succeed:
  ```powershell
  npm run build
  ```
  Expected (abbreviated):
  ```
     ▲ Next.js 15.3.5
     Creating an optimized production build ...
   ✓ Compiled successfully
   ✓ Checking validity of types
   ✓ Collecting page data
   ✓ Generating static pages (5/5)
   ✓ Finalizing page optimization

  Route (app)                    Size      First Load JS
  ┌ ○ /                          ...       ...
  └ ○ /_not-found                ...       ...
  ○  (Static)   prerendered as static content
  ```
- [ ] **STOP condition.** If the build fails with any of:
  - `Cannot find module '../lightningcss.win32-x64-msvc.node'` (or `.../lightningcss.*.node`)
  - `Error: Cannot find the native binding … lightningcss`
  - a `@tailwindcss/postcss` / `Can't resolve 'tailwindcss'` PostCSS error
  - any error naming a path where the space is mis-encoded

  then **STOP immediately and report to the boss** — do not attempt scaffold changes, do not hand-edit node_modules. First remediation the boss will consider: `npm install lightningcss --save-dev` to force the native binary, or bump `tailwindcss` + `@tailwindcss/postcss` to the latest 4.x. This is exactly the risk phase-00 exists to surface early; a failure here is a legitimate, expected outcome to escalate, not to paper over.
- [ ] Secondary (non-gating) checks — record output, do not STOP on lint findings:
  ```powershell
  npm run typecheck
  npm run lint
  ```
  `typecheck` must be clean (TS strict). `lint` should be clean; note any warnings for the boss.
- [ ] Confirm the dev server renders the canary (optional smoke test, Ctrl-C after):
  ```powershell
  npm run dev
  ```
  Expected: `✓ Ready` on `http://localhost:3000`; the page shows "NEXSONIUM scaffold online" with **Nx** in aurum gold.

---

## Task 4 — Populate `design/` from the locked export

**Files:** `design/tokens.md`, `design/copy.md`, `design/believability-audit-v2.md`

The three law documents move from `export/` into `design/` (the working-law home). `export/` keeps its own copies untouched.

- [ ] Copy the three files verbatim (byte-for-byte):
  ```powershell
  Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  New-Item -ItemType Directory -Force "design" | Out-Null
  Copy-Item "export\tokens.md"                  "design\tokens.md"
  Copy-Item "export\copy.md"                    "design\copy.md"
  Copy-Item "export\believability-audit-v2.md"  "design\believability-audit-v2.md"
  ```
- [ ] Verify the copies are identical to source:
  ```powershell
  foreach ($f in "tokens.md","copy.md","believability-audit-v2.md") {
    $a = (Get-FileHash "export\$f").Hash
    $b = (Get-FileHash "design\$f").Hash
    "{0}: {1}" -f $f, ($(if ($a -eq $b) {"OK"} else {"MISMATCH"}))
  }
  ```
  Expected: three `OK` lines.

> Do NOT copy `believability-audit.md` / `believability-audit-v1.md` — v2 is the binding audit (master plan references audit-v2's four P0 fixes).

---

## Task 5 — Author the canonical route registry `design/linkmap.md`

**Files:** `design/linkmap.md`

Every nav/footer label must resolve to a route here; `crawl-links.mjs` will enforce this at phase-02. Blog slugs are **title-derived** from `copy.md` §9 (the standalone export has no CMS/router slugs).

- [ ] Author `design/linkmap.md`:
  ```markdown
  # NEXSONIUM — Linkmap (canonical route registry)
  Phase-00 · authoritative list of every rendered route. crawl-links.mjs (phase-02+)
  fails CI if any nav/footer label resolves to a route not on this table, or if any
  route here has no page. 24 routes total (23 content + 404).

  ## Content routes (23)

  | # | Route | Nav/Footer label | Export baseline (design/reference/<slug>) | Notes |
  |---|---|---|---|---|
  | 1  | `/`                              | (logo → home)            | `home`       | Home |
  | 2  | `/platform`                      | Platform                 | `platform`   | Ported from `Nexsonium - Product.html` |
  | 3  | `/solutions`                     | Solutions                | — (ADR-004)  | **Baseline-exempt** index; built from the solutions template header pattern |
  | 4  | `/solutions/finance`             | Finance Operations       | `solutions`  | copy.md §3.1 |
  | 5  | `/solutions/healthcare`          | Healthcare Operations    | `solutions`  | copy.md §3.2 |
  | 6  | `/solutions/energy`              | Energy & Industrial      | `solutions`  | copy.md §3.3 |
  | 7  | `/solutions/logistics`           | Logistics & Supply Chain | `solutions`  | copy.md §3.4 |
  | 8  | `/solutions/insurance`           | Insurance                | `solutions`  | copy.md §3.5 |
  | 9  | `/customers`                     | Customers                | `customers`  | copy.md §4 index |
  | 10 | `/customers/castellan-energy`    | (card) Castellan Energy  | `case-study` | copy.md §4.1 |
  | 11 | `/customers/marren-health`       | (card) Marren Health     | `case-study` | copy.md §4.2 |
  | 12 | `/customers/arclight-logistics`  | (card) Arclight Logistics| `case-study` | copy.md §4.3 |
  | 13 | `/pricing`                       | Pricing                  | `pricing`    | copy.md §5 |
  | 14 | `/company`                       | Company                  | `company`    | copy.md §6 manifesto |
  | 15 | `/security`                      | Security                 | `security`   | copy.md §8 |
  | 16 | `/demo`                          | Request a Demo (CTA)     | `demo`       | copy.md §7 |
  | 17 | `/blog`                          | Blog                     | `blog`       | copy.md §9 index |
  | 18 | `/blog/the-audit-is-the-product` | (card) “The audit is the product.” | `blog-post` | copy.md §9.1 |
  | 19 | `/blog/why-we-bill-on-runs-not-seats` | (card) “Why we bill on runs, not seats.” | `blog-post` | copy.md §9.2 |
  | 20 | `/blog/the-60-ceiling`           | (card) “The 60% ceiling.” | `blog-post` | copy.md §9.3 |
  | 21 | `/legal/privacy`                 | Privacy                  | `legal`      | copy.md v1.2 addendum body |
  | 22 | `/legal/terms`                   | Terms                    | `legal`      | copy.md v1.2 addendum body |
  | 23 | `/legal/dpa`                     | DPA                      | `legal`      | copy.md v1.2 addendum body (subprocessor + audit-rights) |

  ## System route (1)

  | 24 | `not-found` (404) | (shown on any dead URL) | `404` | LostAgentDot; full nav per audit-v2 P0-4 |

  ## Footer link aliases (targets already on the table — NOT new routes)

  | Footer label | Target |
  |---|---|
  | Integrations | `/platform#integrations` |
  | Careers      | `/company` |
  | Contact      | `/demo` |

  ## Slug derivation note
  Blog slugs are kebab-cased from copy.md §9 titles: `“The 60% ceiling.”` → `the-60-ceiling`
  (the `%` and trailing period are dropped; the numeral is kept, matching the ledger’s “60% ceiling”).
  Solution/case-study slugs match the master plan exactly. These slugs are LOCKED — sitemap,
  OG images (phase-10), and crawl-links all key off them.
  ```

---

## Task 6 — Author the four ADRs

**Files:** `design/decisions/ADR-001-r3f-scope.md`, `design/decisions/ADR-002-gsap-isolation.md`, `design/decisions/ADR-003-footer-clocks-cut.md`, `design/decisions/ADR-004-solutions-index-baseline-exempt.md`

- [ ] Create the folder and all four ADRs.
  ```powershell
  New-Item -ItemType Directory -Force "design\decisions" | Out-Null
  ```
- [ ] `design/decisions/ADR-001-r3f-scope.md`:
  ```markdown
  # ADR-001 — R3F / WebGL scope: desktop-only hero shader, not the dashboard
  Status: Accepted · 2026-07-09 · Phase-00

  ## Context
  User locked a "Code + WebGL upgrade" for the hero. R3F/three is heavy; over-using it
  threatens the Lighthouse-mobile-≥90 gate and multiplies blast radius.

  ## Decision
  WebGL (R3F, `InkFluidLayer`, slow monochrome ink-volume shader) is mounted in **exactly
  one place**: behind the Home hero, desktop only. It is `next/dynamic({ ssr:false })`,
  mounted post-idle, gated on `viewport ≥ 1024px` + `navigator.hardwareConcurrency > 4` +
  no `prefers-reduced-motion`. The shader chunk NEVER ships to mobile. `DashboardInGlass`
  (phase-04) and every other 3D-looking surface use **CSS 3D transforms**, not WebGL.
  Canvas-2D `ParticleField` is the always-present fallback behind the hero.

  ## Consequences
  Mobile Lighthouse is measured without the shader (phase-11). One R3F integration point
  to maintain, capability-gated, with a defined static fallback. Heavy-labour (Opus) owns it.
  ```
- [ ] `design/decisions/ADR-002-gsap-isolation.md`:
  ```markdown
  # ADR-002 — GSAP isolation: Lenis on its own rAF; all GSAP inside the ScrollFilm chunk
  Status: Accepted · 2026-07-09 · Phase-00 (from plan-review correction #1, option b)

  ## Context
  Lenis × ScrollTrigger desync is the top technical risk. GSAP in the shared bundle also
  breaks the phase-11 "zero gsap in shared bundle" size gate.

  ## Decision
  Lenis runs **globally on its own rAF** (`autoRaf`). The shared bundle ships **zero gsap**.
  ALL gsap imports live inside the `ScrollFilm` dynamic chunk. On mount that chunk registers
  `ScrollTrigger`, subscribes `lenis.on('scroll', ScrollTrigger.update)`, and calls
  `ScrollTrigger.refresh()` (again on `fonts.ready`); on unmount it kills its own triggers
  and unsubscribes. The pin wrapper is pre-sized (`min-height:400vh`, no CLS). Mobile = no
  pin, stacked reveals.

  ## Consequences
  Phase-11 bundle gate asserts no gsap in the shared/first-load bundle. Scroll choreography
  is self-contained and tears down cleanly. iOS scroll test happens in phase-04, not phase-11.
  ```
- [ ] `design/decisions/ADR-003-footer-clocks-cut.md`:
  ```markdown
  # ADR-003 — Footer office-clocks: cut by design
  Status: Accepted · 2026-07-09 · Phase-00 (from plan-review correction #7)

  ## Context
  An early D-phase idea floated live office-location clocks in the footer. The locked
  `export/Nexsonium - *.html` footers contain no such element (grep "hits" were Base64
  font-payload noise, not markup).

  ## Decision
  Honor the locked export footer as-is: tagline + nav columns + legal/entity line, **no
  clocks, no office locations**. Do not reintroduce the clock idea.

  ## Consequences
  Footer (phase-02) is built strictly from the locked export. One less live element to
  power/QA. Entity line carries "NEXSONIUM PRIVATE LIMITED · EST. 2022" per copy.md §10.
  ```
- [ ] `design/decisions/ADR-004-solutions-index-baseline-exempt.md`:
  ```markdown
  # ADR-004 — /solutions index is baseline-exempt
  Status: Accepted · 2026-07-09 · Phase-00 (from Round-2 correction R2-4)

  ## Context
  `/solutions` is a NEW overview page (the 5 functions, linking to each slug). The locked
  export has no `/solutions` index reference — only the per-function `Solutions` template.

  ## Decision
  `/solutions` is **baseline-exempt**: it has no `design/reference/` screenshot to diff
  against. Build it strictly from the solutions template's header pattern + existing tokens.
  Mark it baseline-exempt in the fidelity checklist. The **boss explicitly reviews its
  1440px and 375px screenshots at phase-08** in lieu of an automated compare.

  ## Consequences
  Route coverage (24) exceeds export coverage (13): per-function slug pages verify against
  the `solutions` template baseline; the `/solutions` index verifies by boss review only.
  ```

---

## Task 7 — Author `scripts/extract-export.mjs` + install Chromium

**Files:** `scripts/extract-export.mjs`

- [ ] Author `scripts/extract-export.mjs` (complete, no placeholders):
  ```js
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
  ```
- [ ] Install the Chromium browser Playwright drives (writes to the user cache, not the repo):
  ```powershell
  Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  npx playwright install chromium
  ```
  Expected: `Chromium ... downloaded to ...` (or "is already installed").

---

## Task 8 — Run the extraction → 13 DOMs + 26 PNGs

**Files:** generated under `design/reference/<slug>/{dom.html,desktop.png,mobile.png}`

- [ ] Run the capture:
  ```powershell
  npm run extract
  ```
  Expected: 13 `ok` lines then `13/13 pages captured -> ...design\reference`. Exit code 0. If it prints any `FAIL` and exits 1, **STOP and report** — a page did not hydrate; do not proceed to verification with a partial baseline.
- [ ] Assert the on-disk counts match the exit criteria:
  ```powershell
  $doms = (Get-ChildItem "design\reference" -Recurse -Filter "dom.html").Count
  $pngs = (Get-ChildItem "design\reference" -Recurse -Filter "*.png").Count
  "dom.html files: $doms (expect 13)"
  "png files:      $pngs (expect 26)"
  ```
  Expected: `13` and `26`. If either is short, identify the missing slug and re-run; STOP if it will not capture.
- [ ] Spot-check one DOM is real rendered content (not an empty React root):
  ```powershell
  Select-String -Path "design\reference\home\dom.html" -Pattern "autonomous" -SimpleMatch | Select-Object -First 1
  ```
  Expected: a match line (the hero copy rendered). Empty result ⇒ hydration wait too short ⇒ STOP and report.

---

## Task 9 — Author `scripts/extract-tab-bodies.mjs` + capture per-tab bodies

**Files:** `scripts/extract-tab-bodies.mjs`; generated `design/reference/blog-post/<slug>.{html,txt}` and `design/reference/legal/<doc>.{html,txt}`

Blog Post and Legal render their bodies behind a tab-switcher — `design/reference/{blog-post,legal}/dom.html` from Task 8 only captured the **default** tab. This script drives each tab by its **known visible label** (labels come from copy.md — authoritative) and dumps each body as clean `innerText` (curly quotes preserved) — the verbatim source for the Task 11 addendum.

- [ ] Author `scripts/extract-tab-bodies.mjs`:
  ```js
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

  // Resolve a clickable tab control: prefer real roles over raw text so we
  // don't accidentally click a matching word inside the body prose.
  async function findTab(page, label) {
    const rx = new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    for (const role of ["tab", "button", "link"]) {
      const loc = page.getByRole(role, { name: rx });
      if (await loc.count()) return loc.first();
    }
    const txt = page.getByText(rx);
    if (await txt.count()) return txt.first();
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

      for (const tab of job.tabs) {
        const control = await findTab(page, tab.label);
        if (control) {
          await control.click({ timeout: 5000 }).catch(() => {});
          await sleep(900);
        } else {
          warnings.push(`${job.dir}/${tab.slug}: tab "${tab.label}" NOT FOUND`);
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
  ```
- [ ] Run it:
  ```powershell
  npm run extract:bodies
  ```
  Expected: six lines like `blog-post/the-audit-is-the-product: 2314 chars` and `legal/dpa: 4102 chars`. Any `NOT FOUND` warning ⇒ record it and report to the boss (the tab label may differ from copy.md — inspect `design/reference/<dir>/dom.html` for the actual label and update the `label` field, then re-run).

---

## Task 10 — R2-2 / R2-3 body-count verification (decision-log entries)

**Files:** none authored here — findings are recorded in the Task 11 addendum's DECISION LOG. Run these checks and capture the numbers.

- [ ] **R2-2 — blog bodies.** Confirm 3 distinct FULL bodies (not intros):
  ```powershell
  Get-ChildItem "design\reference\blog-post\*.txt" |
    ForEach-Object { "{0}: {1} chars" -f $_.Name, (Get-Content $_ -Raw).Length }
  ```
  Pass criteria: 3 files, each **> 800 chars** (copy.md intros are ~300 chars — a full essay body is materially longer). Also confirm distinctness:
  ```powershell
  Get-ChildItem "design\reference\blog-post\*.txt" |
    ForEach-Object { "{0} :: {1}" -f $_.BaseName, ((Get-Content $_ -Raw) -replace '\s+',' ').Substring(0,100) }
  ```
  Expected: three different opening fingerprints (each begins with its essay's own prose). Also cross-check the raw bundle still holds all three intros (belt-and-suspenders):
  ```powershell
  Select-String -Path "export\Nexsonium - Blog Post.html" -SimpleMatch `
    -Pattern "Everyone demos the agent","Seat pricing made sense","Every RPA program hits" |
    Select-Object -ExpandProperty Pattern -Unique
  ```
  Expected: all three patterns listed. **Phase-00 pre-check already confirmed 3/3 present** — this step validates the captured `.txt` bodies are full, not truncated.
- [ ] **R2-3 — legal bodies.** Confirm all three complete:
  ```powershell
  Get-ChildItem "design\reference\legal\*.txt" |
    ForEach-Object { "{0}: {1} chars" -f $_.Name, (Get-Content $_ -Raw).Length }
  ```
  Pass criteria: `privacy.txt`, `terms.txt`, `dpa.txt` each **> 1500 chars**. Confirm DPA carries its required sections:
  ```powershell
  Select-String -Path "design\reference\legal\dpa.txt" -Pattern "subprocessor","audit" -SimpleMatch |
    Select-Object -ExpandProperty Pattern -Unique
  ```
  Expected: both `subprocessor` and `audit` present.
- [ ] **Record findings** as DECISION LOG entries in the addendum (Task 11), using this format:
  ```
  ### DL-00-01 — R2-2 blog body count
  - Question: Does export/Nexsonium - Blog Post.html contain all 3 full article bodies, or only 1 template article?
  - Evidence: <paste the char-count output + distinct-fingerprint output>
  - Finding: <e.g. "3/3 full bodies present (2.3k / 1.9k / 2.1k chars, distinct)">
  - Decision: EXTRACT VERBATIM (no authoring needed) | AUTHOR body #<n> per §9 title+intro
  - By/date: <builder> / 2026-07-09
  ```
  and the analogous `DL-00-02` for R2-3 legal. (Phase-00 pre-analysis expects both to resolve to EXTRACT VERBATIM — the audit-v2 scorecard confirms extended blog bodies and complete legal bodies exist. If any body comes back short/missing, switch that entry to AUTHOR and follow the contingency in Task 11.)

---

## Task 11 — Author `design/copy-v1.2-addendum.md`

**Files:** `design/copy-v1.2-addendum.md`

This addendum is an appended reference to `copy.md` (which stays the single source of truth). It carries the verbatim legal + blog bodies (from the Task 9 `.txt` captures), an entity block per legal doc, a NUMBERS-LEDGER reconciliation, and the decision log. **Do NOT invent bodies** — paste from the captured `.txt` files. Author bodies only if Task 10 flagged one missing.

- [ ] Author the addendum with this skeleton, filling every `«…»` from the captured `.txt` files and Task-10 findings:
  ```markdown
  # NEXSONIUM — Copy v1.2 Addendum
  Appended to design/copy.md (v1.1). copy.md remains the single source of truth; this
  addendum adds the long-form bodies that exist only in the locked export (legal docs +
  blog essays) plus the legal entity block. Every rendered number here is reconciled to
  copy.md's NUMBERS LEDGER (see LEDGER DELTA below).

  ## CHANGELOG — v1.1 → v1.2
  - Added Privacy / Terms / DPA full bodies, extracted VERBATIM from
    export/Nexsonium - Legal.html (via scripts/extract-tab-bodies.mjs → design/reference/legal/*.txt).
  - Added three blog essay bodies, extracted VERBATIM from export/Nexsonium - Blog Post.html
    (→ design/reference/blog-post/*.txt). [If any were authored, note which + that they match §9 title+intro.]
  - Added a legal ENTITY BLOCK (registered-office + CIN placeholders) — NOT present in the
    export bodies; required for legal go-live.
  - LEDGER DELTA records every number in these bodies not already in copy.md's ledger.
  - DECISION LOG records the R2-2 / R2-3 body-count verification.

  ## EXTRACTION PROVENANCE (how these bodies were obtained — reproducible)
  - Source files: export/Nexsonium - Legal.html, export/Nexsonium - Blog Post.html (immutable).
  - Procedure: `npm run extract:bodies` drives each tab by its copy.md label and writes
    design/reference/{legal,blog-post}/<slug>.txt (clean innerText, curly quotes intact).
  - Verbatim rule: paste the `.txt` content unchanged except trimming the tab-strip label
    line and any trailing "More essays"/"More docs" footer module. Do not alter wording,
    numbers, or punctuation.

  ## 1. LEGAL BODIES (verbatim)

  ### Entity block (prepended to each legal doc + the footer entity line)
  > Nexsonium Private Limited
  > Registered office: «REGISTERED OFFICE ADDRESS — placeholder, supply before legal go-live»
  > CIN: «U74999KA2022PTC000000 — placeholder format, supply actual CIN»

  ### 1.1 Privacy Policy — /legal/privacy
  «paste design/reference/legal/privacy.txt verbatim»

  ### 1.2 Terms of Service — /legal/terms
  «paste design/reference/legal/terms.txt verbatim»

  ### 1.3 Data Processing Agreement (DPA) — /legal/dpa
  «paste design/reference/legal/dpa.txt verbatim — must include the subprocessor list and audit-rights sections»

  ## 2. BLOG BODIES (verbatim)

  ### 2.1 The audit is the product. — /blog/the-audit-is-the-product
  «paste design/reference/blog-post/the-audit-is-the-product.txt verbatim (intro from copy.md §9.1 is its first paragraph)»

  ### 2.2 Why we bill on runs, not seats. — /blog/why-we-bill-on-runs-not-seats
  «paste design/reference/blog-post/why-we-bill-on-runs-not-seats.txt verbatim (copy.md §9.2)»

  ### 2.3 The 60% ceiling. — /blog/the-60-ceiling
  «paste design/reference/blog-post/the-60-ceiling.txt verbatim (copy.md §9.3)»

  ## 3. NUMBERS-LEDGER RECONCILIATION (LEDGER DELTA)
  Every number appearing in §1 and §2 must trace to copy.md's NUMBERS LEDGER. Any number
  not already there is EITHER added below (with a single meaning) OR removed from the body.
  «table: Number | Where it appears (doc/essay) | In copy.md ledger? | Action (KEEP / ADD-to-ledger / STRIP)»

  ## 4. DECISION LOG
  «DL-00-01 (R2-2 blog) and DL-00-02 (R2-3 legal) from Task 10, in the given format»
  ```
- [ ] **NUMBERS-LEDGER reconciliation procedure** (fill §3): scan each body `.txt` for numbers, then decide KEEP / ADD / STRIP against copy.md's ledger:
  ```powershell
  Get-ChildItem "design\reference\blog-post\*.txt","design\reference\legal\*.txt" | ForEach-Object {
    $nums = [regex]::Matches((Get-Content $_ -Raw), '\b\d[\d.,]*\s?(%|K|M|B|x|pp|hrs?|days?|min|months?|quarters?|years?)?') |
            ForEach-Object { $_.Value.Trim() } | Sort-Object -Unique
    "{0}:`n  {1}" -f $_.Name, ($nums -join "  |  ")
  }
  ```
  For each distinct number: if it is already in copy.md's `## NUMBERS LEDGER` with the same meaning → **KEEP**; if new → **ADD** a ledger-delta row (one value, one meaning, e.g. blog §2.3 re-uses "60% ceiling" which is already ledgered ✓); if it contradicts an existing ledger meaning → **STRIP/rephrase** the body. Record every decision in §3. (`check-content.mjs` at phase-10 will fail on any rendered number outside the ledger — blog bodies included — so §3 must be exhaustive.)
- [ ] **Contingency (only if Task 10 flagged a short/missing body):** author that body in the voice of copy.md (§9 intro is paragraph 1; assured, concrete, no hype, every claim carries a number), keep it under the same title, run it through the §3 reconciliation, and note in the CHANGELOG that it was AUTHORED (not extracted). Phase-00 pre-analysis does not expect this path.

---

## Task 12 — Author `README.md`

**Files:** `README.md`

- [ ] Author `README.md`:
  ```markdown
  # NEXSONIUM — Company Website

  Marketing site for Nexsonium ("Ink & Aurum", the element of autonomous operations).
  Next.js 15 App Router · TypeScript strict · Tailwind v4 (CSS-first) · Framer Motion +
  GSAP + Lenis + R3F (progressive) · Supabase (leads, phase-07). Built by porting a locked
  Claude Design export into a componentized, animated app that exceeds the static baseline
  while holding Lighthouse ≥ 90 mobile.

  ## Commands (run from the repo root — the folder name contains a space)
  ```powershell
  npm install
  npm run dev          # dev server on http://localhost:3000
  npm run build        # production build (must stay green every phase)
  npm run typecheck    # tsc --noEmit, strict
  npm run lint         # eslint (next/core-web-vitals + next/typescript)
  npm run extract      # re-capture design/reference baselines (13 DOMs + 26 PNGs)
  npm run extract:bodies  # re-capture tab-switcher bodies (blog + legal)
  ```

  ## Design law (read before changing any UI)
  - `design/tokens.md` — v1.1 tokens (colors, type, motion). Aurum = max ONE per viewport.
  - `design/copy.md` + `design/copy-v1.2-addendum.md` — verbatim copy + NUMBERS LEDGER
    (single source of truth; no rendered number may live outside the ledger).
  - `design/linkmap.md` — canonical registry of all 24 routes.
  - `design/believability-audit-v2.md` — four binding P0 accent-discipline fixes.
  - `design/decisions/ADR-00{1..4}.md` — R3F scope, GSAP isolation, footer clocks cut,
    /solutions index baseline-exempt.
  - `design/reference/<slug>/` — locked baselines each page phase diffs against.
  - `plans/phase-0X-*.md` — the executable build plans, run in order.

  ## Immutable
  `export/` is the locked design origin — never edit it.
  ```

---

## Task 13 — STOP — boss review + git commit (workers NEVER run git)

**Files:** none — this is the boss gate.

- [ ] **Worker STOPs here** and reports to the boss: build gate result (Task 3), on-disk counts (Task 8: 13 DOMs + 26 PNGs), the R2-2/R2-3 findings (Task 10), and any `extract:bodies` warnings.
- [ ] **BOSS** reviews: `package.json` pins, the scaffold files, `linkmap.md` (24 routes resolve), the 4 ADRs, the addendum (verbatim bodies + entity block + ledger delta + decision log), and README.
- [ ] **BOSS** verifies the exit criteria one more time:
  ```powershell
  Set-Location "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"
  npm run build   # green
  "DOMs: $((Get-ChildItem "design\reference" -Recurse -Filter "dom.html").Count)  PNGs: $((Get-ChildItem "design\reference" -Recurse -Filter "*.png").Count)"
  Test-Path "design\copy-v1.2-addendum.md","design\linkmap.md","design\decisions\ADR-001-r3f-scope.md","design\decisions\ADR-004-solutions-index-baseline-exempt.md"
  ```
  Expected: build green · `DOMs: 13  PNGs: 26` · four `True`.
- [ ] **BOSS** commits (the ONLY git commit in this phase):
  ```powershell
  git add -A
  git status   # sanity: confirm design/reference/*.png ARE staged, node_modules/.next are NOT
  git commit -m "$(@'
  Phase-00: foundation — repo, Next 15 scaffold, design baseline

  - git init + .gitignore (design PNGs committed as the fidelity baseline)
  - manual Next.js 15 / TS strict / Tailwind v4 scaffold; build verified green
    in the space-containing Windows path (lightningcss risk cleared)
  - design/ populated: tokens.md, copy.md, believability-audit-v2.md
  - design/linkmap.md (24 routes), ADR-001..004
  - scripts/extract-export.mjs -> 13 reference DOMs + 26 baseline PNGs
  - scripts/extract-tab-bodies.mjs -> per-tab blog + legal bodies
  - R2-2/R2-3 verified; design/copy-v1.2-addendum.md authored
  - README.md

  Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
  '@)"
  ```

## Exit criteria (all must hold before phase-01)
- `npm run build` green in `"COMPANY WEBSITE"`.
- 13 reference `dom.html` + 26 baseline PNGs on disk under `design/reference/`.
- `design/copy-v1.2-addendum.md` authored (verbatim legal + blog bodies, entity block, ledger delta, decision log).
- `design/linkmap.md` (24 routes) + `design/decisions/ADR-001..004` in place.
- Phase committed by the boss.
```
