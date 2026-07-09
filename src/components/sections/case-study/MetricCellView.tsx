// src/components/sections/case-study/MetricCellView.tsx
//
// Shared renderer for the case-study MetricCell union (phase-08 plan D10):
// 'count' cells animate via CountUp; 'text' cells (transitions, comma-
// grouped figures) render as static text — CountUp's toFixed()-based
// renderer has no thousands-separator and cannot animate a transition.

import { CountUp } from '@/components/motion/CountUp';
import type { MetricCell } from '@/data/case-studies';

interface MetricCellViewProps {
  cell: MetricCell;
  className?: string;
}

export function MetricCellView({ cell, className = '' }: MetricCellViewProps) {
  if (cell.kind === 'count') {
    return (
      <span className={className}>
        <CountUp
          value={cell.value}
          decimals={cell.decimals}
          prefix={cell.prefix}
          suffix={cell.suffix}
        />
      </span>
    );
  }
  return <span className={className}>{cell.value}</span>;
}
