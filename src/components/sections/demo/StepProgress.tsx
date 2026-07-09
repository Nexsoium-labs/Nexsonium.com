'use client';

import { m } from 'motion/react';
import { EASE } from '@/lib/motion/constants';

interface StepProgressProps {
  step: 1 | 2 | 3;
  labels: readonly [string, string, string];
}

export function StepProgress({ step, labels }: StepProgressProps) {
  return (
    <ol className="m-0 flex list-none gap-3 p-0" aria-label="Form progress">
      {labels.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        const isActive = n === step;
        const isDone = n < step;
        return (
          <li
            key={label}
            className="flex flex-1 flex-col gap-2"
            aria-current={isActive ? 'step' : undefined}
          >
            <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-hairline">
              <m.div
                className="absolute inset-y-0 left-0 bg-aurum"
                initial={false}
                animate={{ width: isDone || isActive ? '100%' : '0%' }}
                transition={{ duration: 0.42, ease: EASE }}
              />
            </div>
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                isActive ? 'text-paper' : 'text-paper-faint'
              }`}
            >
              {String(n).padStart(2, '0')} — {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
