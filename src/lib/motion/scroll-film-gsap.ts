// src/lib/motion/scroll-film-gsap.ts
// ADR-002: THE ONLY MODULE IN THE APP THAT IMPORTS gsap.
// Imported solely by src/components/systems/ScrollFilm.tsx (next/dynamic ssr:false),
// so gsap is code-split into the ScrollFilm async chunk and never ships in the
// shared / first-load bundle. Do NOT import this file from anywhere else.
"use client";

import { useLayoutEffect, useRef, type MutableRefObject, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "@/lib/motion/lenis"; // phase-01 context hook: () => Lenis | null

let registered = false;
function ensureRegistered() {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  // iOS Safari hardening (risk 1): do not thrash refresh when the address bar
  // shows/hides and only resizes height. Prevents pin jitter on iPad Safari.
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

export interface UseScrollFilmArgs {
  /** the pre-sized outer wrapper (min-height:400vh) that provides scroll length */
  rootRef: RefObject<HTMLDivElement | null>;
  /** the sticky, viewport-height stage that gets pinned in place */
  stageRef: RefObject<HTMLDivElement | null>;
  /** the chapter panels (index 0..N-1) that crossfade */
  chapterRefs: MutableRefObject<Array<HTMLDivElement | null>>;
  /** number of chapters (4) */
  chapterCount: number;
  /** false on mobile / reduced-motion → the hook is fully inert */
  enabled: boolean;
  /** fired ONLY when the active chapter index changes (≤ N-1 times per pass) */
  onActiveChange: (index: number) => void;
}

/**
 * Pins `stageRef`, scrubs a crossfade timeline across the chapter panels, snaps to
 * each chapter, and reports the active index via `onActiveChange`. Wires ScrollTrigger
 * to the global Lenis instance and refreshes on mount + fonts.ready. Tears down its own
 * triggers/tweens (and the Lenis subscription) on unmount — nothing global is touched.
 */
export function useScrollFilm({
  rootRef,
  stageRef,
  chapterRefs,
  chapterCount,
  enabled,
  onActiveChange,
}: UseScrollFilmArgs): void {
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const onActiveRef = useRef(onActiveChange);
  onActiveRef.current = onActiveChange;

  useLayoutEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    const stage = stageRef.current;
    const chapters = chapterRefs.current.slice(0, chapterCount).filter(Boolean) as HTMLDivElement[];
    if (!root || !stage || chapters.length < 2) return;

    ensureRegistered();

    const N = chapters.length;
    let lastIndex = -1;
    const reportIndex = (progress: number) => {
      const idx = Math.min(N - 1, Math.max(0, Math.round(progress * (N - 1))));
      if (idx !== lastIndex) {
        lastIndex = idx;
        onActiveRef.current(idx);
      }
    };

    // Keep ScrollTrigger in lockstep with Lenis' smooth scroll. Lenis runs its OWN
    // rAF (autoRaf:true, phase-01) — we neither start a rAF nor call lenis.raf here.
    // We only forward each Lenis scroll frame to ScrollTrigger.
    const lenisInstance = lenisRef.current;
    const onLenisScroll = () => ScrollTrigger.update();
    if (lenisInstance) lenisInstance.on("scroll", onLenisScroll);

    // Scoped context → ctx.revert() kills ONLY the triggers/tweens created here.
    const ctx = gsap.context(() => {
      gsap.set(chapters, { autoAlpha: 0, yPercent: 6 });
      gsap.set(chapters[0]!, { autoAlpha: 1, yPercent: 0 });
      reportIndex(0);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          pin: stage,
          pinSpacing: false, // wrapper is pre-sized 400vh → no pin-spacer injected → zero CLS (risk 8)
          scrub: 0.5,
          snap: {
            snapTo: 1 / (N - 1), // snaps to 0, 1/3, 2/3, 1
            duration: { min: 0.15, max: 0.4 },
            ease: "power2.inOut",
          },
          invalidateOnRefresh: true,
          onUpdate: (self) => reportIndex(self.progress),
          onRefresh: (self) => reportIndex(self.progress),
        },
      });

      // Crossfade chapter i-1 → i across each equal segment (transform + opacity only).
      for (let i = 1; i < N; i++) {
        tl.to(chapters[i - 1]!, { autoAlpha: 0, yPercent: -6, duration: 0.4 }, ">")
          .to(chapters[i]!, { autoAlpha: 1, yPercent: 0, duration: 0.4 }, "<");
      }
    }, root);

    // Refresh now, and again once webfonts settle — serif metrics shift the pin math.
    ScrollTrigger.refresh();
    let cancelled = false;
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      if (lenisInstance) lenisInstance.off("scroll", onLenisScroll);
      ctx.revert(); // kills THIS component's triggers + tweens only; leaves Lenis running
    };
  }, [enabled, rootRef, stageRef, chapterRefs, chapterCount]);
}
