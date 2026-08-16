# Safari / iOS Manual Walkthrough — phase-11

> **STATUS: DEFERRED TO USER (macOS/iOS device required).** This walkthrough was authored during phase-11 but NOT executed — the build/QA environment is Windows, which cannot run Safari (macOS) or an iOS device/Simulator. The boxes below are the real checks to run; hand this to a reviewer on a Mac + a real iPhone (or the iOS Simulator) against the phase-12 preview/production URL, tick each box, and log any finding into the fix loop. Nothing here is a code defect found; it is the acceptance checklist that still needs a device pass before/at go-live.

Run in Safari (macOS) AND on a real iPhone (or iOS Simulator) against the production server /
preview. The desktop-only WebGL shader (ADR-001) is NOT served to iOS — iOS must fall back to the
canvas ParticleField, so the checks below focus on that fallback + WebKit-specific behavior.

## Autoplay & media policy (WebKit is strict)
- [ ] There is NO `<video>` on this site (hero = code cinema + WebGL, not video — locked decision). Confirm no `<video>` element ships on any route (so WebKit autoplay policy is a non-issue). If one was added, it must be `muted` + `playsinline` + `autoPlay` and show a clean poster frame if blocked.
- [ ] Canvas ParticleField animates on iOS (it is the shader fallback there) and does NOT pin the CPU
      / spin the fans — DPR capped at 1.5, IntersectionObserver + visibility pause working.
- [ ] `prefers-reduced-motion` (iOS Settings → Accessibility → Motion → Reduce Motion) freezes canvas +
      Framer loops to their defined static state; the page stays complete and legible.

## Rendering / performance (WebKit)
- [ ] backdrop-blur surfaces (DashboardInGlass glass, condensed nav) render crisp with no visible
      banding or repaint jank while scrolling on iOS. If they stutter, reduce blur radius or swap to a
      pre-blurred layer on iOS only.
- [ ] The film grain SVG (feTurbulence, opacity 0.03) renders without a gray wash or a moiré on Retina.
- [ ] Metric platinum gradient (65% floor) shows no banding on the P3 iPhone display.

## ScrollFilm pin (cross-ref phase-04 — iOS pin was FIRST tested there)
- [ ] Home + /platform pinned ScrollFilm sections pin/unpin smoothly on iOS Safari with no rubber-band
      overscroll fighting the pin, no jump when the URL bar shows/hides, and no `100vh` gap (dvh /
      pre-sized wrapper). Re-confirm the phase-04 fix still holds; if regressed, that is a phase-04 defect.
- [ ] Mobile Safari uses the NO-PIN stacked-reveal fallback (ADR-002) — confirm the film degrades to
      stacked chapters on the phone, not a broken pin.
- [ ] Lenis smooth-scroll feels right on iOS (no double-scroll / momentum fight); native momentum on
      overflow regions still works.

## Wayfinding / chrome
- [ ] Nav condense, the demo CTA, and the ticker behave at iPhone widths; responsive floors from
      tokens.md §8.9 (nav text links hidden <720px, ticker rate counter hidden <640px) trigger correctly.

## Forms (added phase-07 demo form + phase-10 whitepaper request)
- [ ] `/demo` multi-step form and `/security` whitepaper email form: iOS keyboard shows the correct
      type (email keyboard for the email field, `type="email"` + `autoComplete`), submit works, and the
      success state renders. No zoom-on-focus jump (16px+ input font).

## Verdict
- [ ] No iOS-only breakage. Any finding logged into the fix loop (or, if it is a pin regression, back to
      the phase-04 owner). The site degrades gracefully on weak Wi-Fi (shader off, particles static) and
      stays fully functional.
- [ ] Reviewer: ______________________  Device(s): ______________________  Date: ______________________
