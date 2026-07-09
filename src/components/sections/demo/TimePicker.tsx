'use client';

import { useMemo } from 'react';
import { timeOfDayOptions } from '@/data/demo';

interface TimePickerProps {
  selectedDay: string | null;
  selectedTimeOfDay: string | null;
  onSelectDay: (iso: string) => void;
  onSelectTimeOfDay: (value: string) => void;
}

interface DayOption {
  iso: string;
  weekday: string;
  dayNumber: string;
}

function nextWeekdays(count: number): DayOption[] {
  const days: DayOption[] = [];
  const cursor = new Date();
  let guard = 0;
  while (days.length < count && guard < 30) {
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
    const dow = cursor.getDay();
    if (dow === 0 || dow === 6) continue; // skip weekends
    days.push({
      iso: cursor.toISOString().slice(0, 10),
      weekday: cursor.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      dayNumber: String(cursor.getDate()),
    });
  }
  return days;
}

export function TimePicker({
  selectedDay,
  selectedTimeOfDay,
  onSelectDay,
  onSelectTimeOfDay,
}: TimePickerProps) {
  // Computed once per mount, not on every render — the exact date list
  // only needs to be fresh when the page loads, not per keystroke.
  const days = useMemo(() => nextWeekdays(5), []);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="m-0 mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper-faint">
          Preferred day <span className="normal-case tracking-normal">(optional)</span>
        </p>
        <div
          role="radiogroup"
          aria-label="Preferred day"
          className="flex gap-2"
          data-dynamic-date="true"
        >
          {days.map((day) => {
            const isSelected = selectedDay === day.iso;
            return (
              <button
                key={day.iso}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectDay(day.iso)}
                className={`flex w-14 flex-col items-center gap-1 rounded-sm border px-2 py-3 transition-colors duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 ${
                  isSelected
                    ? 'border-hairline-strong bg-[rgba(233,228,216,0.06)] text-paper'
                    : 'border-hairline text-paper-dim hover:border-hairline-strong'
                }`}
              >
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-paper-faint">
                  {day.weekday}
                </span>
                <span className="font-serif text-[18px] leading-none">{day.dayNumber}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="m-0 mb-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-paper-faint">
          Time of day <span className="normal-case tracking-normal">(optional)</span>
        </p>
        <div role="radiogroup" aria-label="Preferred time of day" className="flex flex-wrap gap-2">
          {timeOfDayOptions.map((option) => {
            const isSelected = selectedTimeOfDay === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectTimeOfDay(option)}
                className={`whitespace-nowrap rounded-sm border px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 ${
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
      </div>
    </div>
  );
}
