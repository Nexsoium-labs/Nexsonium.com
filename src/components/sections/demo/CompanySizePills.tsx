'use client';

import { companySizeOptions } from '@/data/demo';

interface CompanySizePillsProps {
  value: string | null;
  onChange: (value: string) => void;
}

export function CompanySizePills({ value, onChange }: CompanySizePillsProps) {
  return (
    <div role="radiogroup" aria-label="Company size" className="flex flex-wrap gap-2.5">
      {companySizeOptions.map((option) => {
        const isSelected = value === option;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option)}
            className={`whitespace-nowrap rounded-sm border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 ${
              isSelected
                ? 'border-hairline-strong bg-[rgba(233,228,216,0.06)] text-paper'
                : 'border-hairline text-paper-dim hover:border-hairline-strong'
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
