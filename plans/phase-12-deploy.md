# Phase 12 — Vercel Deploy & Demo Hardening (DEFERRED)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **STATUS: DEFERRED.** Do NOT run this phase until the user explicitly says "deploy" / "take it live". Phases 00–11 finish at a verified local production build; this phase is the go-live step. It requires an interactive `vercel login` the user must perform.

**Goal:** Deploy the completed NEXSONIUM site to Vercel with production env vars, security headers, and verified Supabase RLS, then hand the user a live-demo runbook.

**Architecture:** The app is a statically-generated Next.js 15 site with one server action (demo lead capture) writing to Supabase. Deployment is a standard Vercel project import; the only runtime secrets are the Supabase URL + service-role key. Security headers ship via `next.config.ts` (or `vercel.json`). No other backend.

**Tech Stack:** Vercel · Next.js 15 · Supabase (production project) · @vercel/og (edge).

**Preconditions (all must be true before starting):**
- Phase-11 complete: `next build` green, Lighthouse mobile ≥90 on Home/Platform/Pricing/customers/castellan-energy, zero dead links, check-content passing.
- User has said to go live.
- User has a Supabase **production** project (may differ from the phase-07 dev project) and the real registered-office address + CIN for the legal entity block (ADR/phase-00 open item).

---

### Task 1: Pre-deploy verification (boss-run, local)

- [ ] **Step 1: Confirm clean production build**

Run: `cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"; npm run build`
Expected: build completes, all 24 routes listed as static/prerendered, zero type errors, zero ESLint errors.

- [ ] **Step 2: Confirm the gates from phase-10/11 still pass**

Run: `node scripts/crawl-links.mjs; node scripts/check-content.mjs`
Expected: both exit 0 — zero dead links; every rendered number (incl. blog bodies) in the NUMBERS LEDGER; curly quotes only.

- [ ] **Step 3: Fill the legal entity placeholders**

Replace the `«REGISTERED OFFICE»` and `«CIN»` placeholders in `src/data/legal.ts` / `src/data/company.ts` / footer with the real values the user provides. Re-run `check-content.mjs`.
Expected: no `«…»` placeholder tokens remain in rendered legal/company/footer output.

---

### Task 2: Security headers

**Files:**
- Modify: `next.config.ts`

- [ ] **Step 1: Add a strict header set**

```ts
// next.config.ts — add to the config object
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // CSP: allow self; the WebGL/canvas + next/og are same-origin. No third-party scripts ship.
  { key: "Content-Security-Policy", value:
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; " +
    "script-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self' https://*.supabase.co; " +
    "frame-ancestors 'none'; base-uri 'self'; form-action 'self'" },
]
// inside nextConfig:
//   async headers() { return [{ source: "/:path*", headers: securityHeaders }] }
```

Note: if a `'unsafe-inline'` script CSP is unacceptable, switch to a nonce-based CSP via middleware — but verify Framer Motion / next/font inline styles still render. Ship the above first, tighten if the user's security review requires.

- [ ] **Step 2: Rebuild and smoke-test headers locally**

Run: `npm run build; npm run start` then in another shell `curl -sI http://localhost:3000 | Select-String -Pattern "content-security-policy|strict-transport|x-frame"`
Expected: all three headers present. Confirm the site still renders (no CSP-blocked styles/canvas in the browser console).

---

### Task 3: Vercel project + env vars

- [ ] **Step 1: User logs in (interactive — user runs this)**

Tell the user to run in this session: `! npx vercel login`
Expected: browser auth completes; CLI reports logged in.

- [ ] **Step 2: Link the project**

Run: `cd "C:\Users\BHARATH ANTONY\Documents\NEXSONIUM\COMPANY WEBSITE"; npx vercel link`
Choose scope + create/link the `nexsonium` project. Root directory = repo root (the app is at root).

- [ ] **Step 3: Set production env vars**

Run (values from the user's **production** Supabase project):
```
npx vercel env add SUPABASE_URL production
npx vercel env add SUPABASE_SERVICE_ROLE_KEY production
```
Expected: both stored. Confirm with `npx vercel env ls`. The service-role key is server-only (used inside the server action) — it is never referenced by client code; verify with `grep -r SERVICE_ROLE src/` showing only `src/lib/supabase/server.ts` / the action.

- [ ] **Step 4: Apply the Supabase migration to production**

Apply `supabase/migrations/0001_demo_requests.sql` to the production project (Supabase SQL editor or `supabase db push`). Then run the RLS verification queries from phase-07:
- anon INSERT succeeds;
- anon SELECT returns 0 rows / permission denied.
Expected: insert-only RLS confirmed on production.

---

### Task 4: Deploy

- [ ] **Step 1: Preview deploy**

Run: `npx vercel` (preview). Open the preview URL.
Expected: all 24 routes load; OG images render; demo form submits and a row lands in production Supabase; ticker streams; hero shader loads on desktop only.

- [ ] **Step 2: Boss review of the preview**

Walk all 24 routes at desktop + mobile widths in the browser. Verify: no console errors, aurum discipline holds, signal green live-only, reduced-motion honored (toggle OS setting).

- [ ] **Step 3: Production deploy**

Run: `npx vercel --prod`
Expected: production URL live. Re-run the demo-form submission against prod and confirm the row in Supabase.

---

### Task 5: Live-demo runbook (deliverable to user)

- [ ] **Step 1: Write `docs/LIVE_DEMO_CHECKLIST.md`**

Include:
- **Load test note:** ~30 people hitting the site simultaneously — the site is static + edge OG + one insert-only server action, so it scales trivially on Vercel's CDN; the only shared write path is the demo form (insert-only, rate-limited). No concern at 30 concurrent.
- **Pre-demo:** warm the routes (visit Home/Platform/Pricing once so ISR/edge caches are hot); confirm the Supabase project isn't paused; have the reduced-motion toggle demo ready.
- **5-point walkthrough script (what to say per page):** (1) Home hero + scroll-film — "agents read the ticket, do the work, verify, report"; (2) the pinned How-It-Works film; (3) /platform live ScenarioDemo — run one scenario end-to-end incl. the retry beat; (4) a case study with the count-up metrics; (5) open the code — "every route, every API, every pixel."
- **Fallback:** if projector Wi-Fi is weak, the site degrades (shader off, particles static) but stays fully functional — mention `prefers-reduced-motion` and the low-end capability gates as a feature, not a bug.

---

### Task 6: STOP — boss review + git commit + tag

- [ ] Boss reviews the deploy, the runbook, and the production Supabase insert.
- [ ] Boss commits: `git add -A && git commit -m "chore: production deploy config, security headers, live-demo runbook"`
- [ ] Boss tags the release: `git tag v1.0` (workers NEVER run git — the boss does all commits/tags).

**Exit criteria:** site live on Vercel production, security headers verified, production Supabase RLS verified with a real insert, live-demo runbook delivered, `v1.0` tagged.
