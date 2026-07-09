// src/components/motion/DrawSVG.tsx
//
// Maps 1:1 to the export's `data-draw` attribute. FM pathLength 0->1,
// 80ms/path stagger. DrawGroup assigns each child DrawSVG a sequential
// index (used for the stagger delay unless an explicit `index` prop is
// given) and exposes a `replayKey` that increments on group hover; each
// DrawSVG remounts its <m.path> via `key={replayKey}`, which resets
// `initial` and replays the draw from 0.
//
// NOTE: DrawGroup mutates a ref counter during render (reset once per
// DrawGroup render pass, incremented once per child DrawSVG render as
// React renders the children array). This is a deliberate, scoped
// exception to "don't mutate refs during render", used only for this
// compound-component index-registry pattern — it is idempotent per commit
// and has no other side effects.

"use client";

import { m, useInView } from "motion/react";
import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DRAW_STAGGER, DUR, EASE } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface DrawGroupContextValue {
  replayKey: number;
  registerIndex: () => number;
}

const DrawGroupContext = createContext<DrawGroupContextValue | null>(null);

interface DrawGroupProps {
  children: ReactNode;
  className?: string;
  replayOnHover?: boolean;
}

export function DrawGroup({ children, className = "", replayOnHover = true }: DrawGroupProps) {
  const [replayKey, setReplayKey] = useState(0);
  const indexCounter = useRef(0);
  indexCounter.current = 0; // reset each render so children re-register in JSX order

  const registerIndex = () => indexCounter.current++;

  return (
    <DrawGroupContext.Provider value={{ replayKey, registerIndex }}>
      <div
        className={className}
        onMouseEnter={() => {
          if (replayOnHover) setReplayKey((key) => key + 1);
        }}
      >
        {children}
      </div>
    </DrawGroupContext.Provider>
  );
}

interface DrawSVGProps {
  d: string;
  viewBox: string;
  width?: number | string;
  height?: number | string;
  className?: string;
  strokeWidth?: number;
  index?: number;
}

export function DrawSVG({
  d,
  viewBox,
  width,
  height,
  className = "",
  strokeWidth = 1.5,
  index,
}: DrawSVGProps) {
  const group = useContext(DrawGroupContext);
  const ref = useRef<SVGSVGElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.2 });
  const reducedMotion = usePrefersReducedMotion();
  const resolvedIndex = index ?? group?.registerIndex() ?? 0;
  const replayKey = group?.replayKey ?? 0;

  const pathStyle = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
  };

  if (reducedMotion) {
    return (
      <svg
        ref={ref}
        viewBox={viewBox}
        width={width}
        height={height}
        className={className}
        data-draw="static"
        aria-hidden="true"
      >
        <path d={d} style={pathStyle} pathLength={1} />
      </svg>
    );
  }

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      width={width}
      height={height}
      className={className}
      data-draw="animated"
      aria-hidden="true"
    >
      <m.path
        key={replayKey}
        d={d}
        style={pathStyle}
        initial={{ pathLength: 0 }}
        animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
        transition={{
          duration: DUR.cinematic,
          ease: EASE,
          delay: resolvedIndex * DRAW_STAGGER,
        }}
      />
    </svg>
  );
}
