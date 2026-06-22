"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { toDateKey } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function Calendar({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (dateKey: string) => void;
}) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const [view, setView] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const year = view.getFullYear();
  const month = view.getMonth();

  // Monday-first offset
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const leadingBlanks = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const canGoPrev = view > minMonth;

  const cells: (Date | null)[] = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="select-none">
      <div className="flex items-center justify-between px-1 pb-4">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setView(new Date(year, month - 1, 1))}
          className="grid h-9 w-9 place-items-center rounded-full text-ink-light transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h3 className="text-lg font-bold text-ink">
          {MONTHS[month]} {year}
        </h3>
        <button
          type="button"
          onClick={() => setView(new Date(year, month + 1, 1))}
          className="grid h-9 w-9 place-items-center rounded-full text-ink-light transition hover:bg-gray-100"
          aria-label="Next month"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 border-b border-gray-100 pb-2">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="text-center text-xs font-semibold uppercase tracking-wide text-ink-muted"
          >
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {cells.map((date, i) => {
          if (!date) return <div key={i} className="aspect-square" />;
          const key = toDateKey(date);
          const isPast = key < todayKey;
          const isToday = key === todayKey;
          const isSelected = key === selected;
          return (
            <div key={i} className="flex aspect-square items-center justify-center p-1">
              <button
                type="button"
                disabled={isPast}
                onClick={() => onSelect(key)}
                className={cn(
                  "flex h-full w-full items-center justify-center rounded-xl text-sm font-medium transition",
                  isPast && "cursor-not-allowed text-gray-300",
                  !isPast && !isSelected && "text-ink hover:bg-brand/15",
                  isSelected && "bg-brand text-ink font-bold shadow-glow",
                  isToday && !isSelected && "ring-1 ring-brand-400"
                )}
              >
                {date.getDate()}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
