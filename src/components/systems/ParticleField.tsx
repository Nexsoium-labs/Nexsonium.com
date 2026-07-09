// src/components/systems/ParticleField.tsx
//
// Canvas-2D aurum ember field — the always-present atmosphere layer behind the
// hero (alpha 0.05–0.14, tokens.md §8.2 atmosphere tier; does NOT count against
// one-aurum-per-viewport). Slow upward drift + sinusoidal sway + rare twinkle.
//
// Bundle/perf discipline (phase-03 risk 2): no deps; delta-time loop; ZERO
// per-frame allocations (pre-allocated Float32Array buffers, primitive locals
// only inside the loop); DPR capped at 1.5; pauses via IntersectionObserver +
// visibilitychange. Renders a single STATIC frame (no RAF) under reduced-motion,
// Save-Data, or hardwareConcurrency <= 4. Mounted post-idle, ssr:false by Hero.
//
// TypeScript note: under noUncheckedIndexedAccess, Float32Array element access is
// `number | undefined`, so reads use `!` (every index is provably in-bounds:
// 0 <= i < COUNT === buffer length) and compound assignment is expanded to a
// plain write of an explicit expression.

"use client";

import { useEffect, useRef } from "react";

interface Props {
  className?: string;
  density?: number;
}

export default function ParticleField({ className, density }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData =
      (navigator as unknown as { connection?: { saveData?: boolean } }).connection
        ?.saveData === true;
    const lowCore = (navigator.hardwareConcurrency ?? 8) <= 4;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const staticMode = reduced || saveData || lowCore;

    const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    const COUNT = density ?? (isMobile ? 20 : Math.round(48 + Math.random() * 22)); // 48–70

    // Pre-allocated buffers — no object creation inside the RAF loop.
    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    const pv = new Float32Array(COUNT); // upward px/s
    const pph = new Float32Array(COUNT); // sway phase
    const psw = new Float32Array(COUNT); // sway freq
    const pa = new Float32Array(COUNT); // base alpha
    const psz = new Float32Array(COUNT); // radius
    const ptw = new Float32Array(COUNT); // twinkle timer

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * DPR));
      canvas.height = Math.max(1, Math.floor(height * DPR));
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };

    const seed = () => {
      for (let i = 0; i < COUNT; i++) {
        px[i] = Math.random() * width;
        py[i] = Math.random() * height;
        pv[i] = 6 + Math.random() * 12;
        pph[i] = Math.random() * Math.PI * 2;
        psw[i] = 0.15 + Math.random() * 0.5;
        pa[i] = 0.05 + Math.random() * 0.09; // 0.05–0.14
        psz[i] = 0.6 + Math.random() * 1.4;
        ptw[i] = Math.random() * 6;
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < COUNT; i++) {
        const sway = Math.sin(t * psw[i]! + pph[i]!) * 8;
        const tw = ptw[i]!;
        let a = pa[i]!;
        if (tw < 0.35) a = Math.min(0.18, a + (0.35 - tw) * 0.25); // rare twinkle
        ctx.beginPath();
        ctx.arc(px[i]! + sway, py[i]!, psz[i]!, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201,169,97,${a.toFixed(3)})`;
        ctx.fill();
      }
    };

    resize();
    seed();

    if (staticMode) {
      draw(0);
      const onResizeStatic = () => {
        resize();
        seed();
        draw(0);
      };
      window.addEventListener("resize", onResizeStatic);
      return () => window.removeEventListener("resize", onResizeStatic);
    }

    let raf = 0;
    let last = 0;
    let t = 0;
    let running = false;
    let onScreen = true;

    const loop = (now: number) => {
      if (!running) return;
      if (!last) last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      for (let i = 0; i < COUNT; i++) {
        py[i] = py[i]! - pv[i]! * dt;
        ptw[i] = ptw[i]! - dt;
        if (ptw[i]! < 0) ptw[i] = 4 + Math.random() * 8;
        if (py[i]! < -4) {
          py[i] = height + 4;
          px[i] = Math.random() * width;
        }
      }
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (!running) {
        running = true;
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries[0]?.isIntersecting ?? true;
        if (onScreen && document.visibilityState === "visible") start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onVis = () => {
      if (document.visibilityState === "visible" && onScreen) start();
      else stop();
    };
    document.addEventListener("visibilitychange", onVis);

    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", onResize);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}
