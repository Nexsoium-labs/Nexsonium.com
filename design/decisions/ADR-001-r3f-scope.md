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
