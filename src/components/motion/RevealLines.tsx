// src/components/motion/RevealLines.tsx
//
// Maps 1:1 to the export's `data-lines` attribute. tokens.md §6: per-line
// translateY 115% -> 0%, 900ms, 80ms/line stagger. Algorithm: wrap every
// word in a span, measure each span's offsetTop post-layout, group
// consecutive words sharing an offsetTop into a "line", re-render as
// overflow-hidden line wrappers each containing an animated inner span.
//
// SSR-safe: pass 1 renders plain (readable, wrapped-in-spans) text with no
// motion applied — search engines and no-JS clients see real text. Pass 2
// (post-measure) swaps in the animated line structure.
//
// lcpMode forces the opacity-only fallback even without reduced-motion —
// use it on the above-the-fold mobile hero H1 (phase-03's LCP gate).

"use client";

import { m, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE, LINE_STAGGER } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface RevealLinesProps {
  text: string;
  className?: string;
  lineClassName?: string;
  as?: "h1" | "h2" | "h3" | "p";
  lcpMode?: boolean;
}

interface MeasuredLine {
  words: string[];
}

export function RevealLines({
  text,
  className = "",
  lineClassName = "",
  as: Tag = "p",
  lcpMode = false,
}: RevealLinesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [lines, setLines] = useState<MeasuredLine[] | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });
  const reducedMotion = usePrefersReducedMotion();
  const words = text.split(" ");
  const useOpacityOnly = reducedMotion || lcpMode;

  useEffect(() => {
    if (useOpacityOnly) return;

    // Trim stale trailing refs if `text` shrank across a re-render.
    wordRefs.current.length = words.length;
    const spans = wordRefs.current;
    if (spans.length === 0 || spans.some((span) => !span)) return;

    const grouped: MeasuredLine[] = [];
    let currentTop: number | null = null;

    spans.forEach((span, index) => {
      const top = span!.offsetTop;
      if (currentTop === null || top !== currentTop) {
        grouped.push({ words: [words[index]!] });
        currentTop = top;
      } else {
        grouped[grouped.length - 1]!.words.push(words[index]!);
      }
    });

    setLines(grouped);
    // Deliberately no ResizeObserver: marketing headlines don't reflow
    // mid-session on this site. Add one here if a future page needs
    // resize-safe re-grouping (e.g. a resizable panel).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, useOpacityOnly]);

  if (useOpacityOnly) {
    return (
      <div ref={containerRef} data-lines="opacity-only">
        <Tag className={className}>
          <m.span
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.2, ease: "linear" }}
          >
            {text}
          </m.span>
        </Tag>
      </div>
    );
  }

  if (!lines) {
    // Pass 1: plain text, invisible measurement spans, SSR-safe.
    return (
      <div ref={containerRef} data-lines="measuring">
        <Tag className={className}>
          {words.map((word, index) => (
            <span
              key={`${word}-${index}`}
              ref={(node) => {
                wordRefs.current[index] = node;
              }}
              style={{ display: "inline-block" }}
            >
              {word}
              {index < words.length - 1 ? " " : ""}
            </span>
          ))}
        </Tag>
      </div>
    );
  }

  // Pass 2: measured lines, overflow-hidden wrappers, staggered reveal.
  return (
    <div ref={containerRef} data-lines="split">
      <Tag className={className}>
        {lines.map((line, lineIndex) => (
          <span key={lineIndex} className={`block overflow-hidden ${lineClassName}`}>
            <m.span
              className="block"
              initial={{ y: "115%" }}
              animate={isInView ? { y: "0%" } : { y: "115%" }}
              transition={{
                duration: 0.9,
                ease: EASE,
                delay: lineIndex * LINE_STAGGER,
              }}
            >
              {line.words.join(" ")}
            </m.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}
