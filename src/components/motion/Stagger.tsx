// src/components/motion/Stagger.tsx
//
// tokens.md §6: 70ms between siblings, cap chains at 5 (the 6th+ sibling
// shares the 5th's delay rather than accumulating further). Each child is
// wrapped individually (not via Framer's staggerChildren orchestration) so
// the cap can be applied precisely.

"use client";

import { m } from "motion/react";
import { Children, isValidElement, type ReactNode } from "react";
import { DUR, EASE, SIBLING_STAGGER, STAGGER_CAP } from "@/lib/motion/constants";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

interface StaggerProps {
  children: ReactNode;
  className?: string;
}

export function Stagger({ children, className = "" }: StaggerProps) {
  const reducedMotion = usePrefersReducedMotion();
  const items = Children.toArray(children).filter(isValidElement);

  return (
    <div className={className} data-stagger={items.length}>
      {items.map((child, index) => {
        const cappedIndex = Math.min(index, STAGGER_CAP - 1);

        if (reducedMotion) {
          return (
            <m.div
              key={index}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.2, ease: "linear" }}
            >
              {child}
            </m.div>
          );
        }

        return (
          <m.div
            key={index}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: DUR.standard,
              ease: EASE,
              delay: cappedIndex * SIBLING_STAGGER,
            }}
          >
            {child}
          </m.div>
        );
      })}
    </div>
  );
}
