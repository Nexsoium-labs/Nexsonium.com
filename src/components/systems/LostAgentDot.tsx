// src/components/systems/LostAgentDot.tsx
//
// A single wandering dot (signal green, #46C288) with a fading trail,
// confined to its own absolutely-positioned canvas — the 404 page's one
// "living" decoration, per phase-09 task scope. NOT a data feed: it does
// not claim to represent any real event, unlike NavTicker/Heartbeat
// elsewhere on the site, which are honest live signals. This is
// decoration only, scoped to a page that by definition has nothing live
// to show.
//
// Craft bar matches phase-03's ParticleField (per the master plan):
// DPR capped at 1.5, IntersectionObserver + Page Visibility pause so an
// off-screen or backgrounded canvas burns zero cycles, reduced-motion
// renders one static dot at center (no rAF loop started at all).

'use client';

import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/lib/motion/reduced-motion';

const DPR_CAP = 1.5;
const TRAIL_ALPHA = 0.08; // repaint alpha per frame — higher = shorter trail
const DOT_RADIUS = 3;
const SPEED = 0.35; // px/frame at 1x DPR, before easing
const SIGNAL_COLOR = '70, 194, 136'; // #46C288 as an rgb() triple, tokens.md §1

export function LostAgentDot({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let rafId = 0;
    let running = false;

    const pickTarget = () => {
      targetX = Math.random() * width;
      targetY = Math.random() * height;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (x === 0 && y === 0) {
        x = width / 2;
        y = height / 2;
        pickTarget();
      }
    };

    const tick = () => {
      // Fade the previous frame instead of clearing — this IS the trail.
      ctx.fillStyle = `rgba(7, 7, 9, ${TRAIL_ALPHA})`; // tokens.md ink-0
      ctx.fillRect(0, 0, width, height);

      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        pickTarget();
      } else {
        x += (dx / dist) * SPEED * dpr;
        y += (dy / dist) * SPEED * dpr;
      }

      ctx.beginPath();
      ctx.arc(x, y, DOT_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${SIGNAL_COLOR}, 0.9)`;
      ctx.fill();

      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    resize();
    const onResize = () => resize();
    window.addEventListener('resize', onResize);

    const io = new IntersectionObserver(
      (entries) => {
        // Single-target observer (io.observe(canvas) below, called once) —
        // entries[0] is always the canvas's own entry when this fires.
        // Runtime-safe `!` under noUncheckedIndexedAccess: provably
        // in-bounds for a one-target IntersectionObserver.
        const entry = entries[0]!;
        if (entry.isIntersecting && !document.hidden) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else io.takeRecords(); // re-evaluated on next IO callback / already-visible case
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    // Static fallback: one dot, centered, no motion, no canvas/rAF at all.
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
        <span
          className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ backgroundColor: `rgba(${SIGNAL_COLOR}, 0.9)` }}
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
