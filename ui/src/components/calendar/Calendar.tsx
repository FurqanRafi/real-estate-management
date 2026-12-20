'use client';

import { useMemo, useState } from 'react';
import { cn } from '../../utils/cn';
import { toIsoDateString } from '../../utils/formatters';
import { ChevronLeftIcon, ChevronRightIcon } from '../icons/Icons';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export interface CalendarMarker {
  /** YYYY-MM-DD or Date */
  date: Date | string;
  label?: string;
  tone?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
}

export interface CalendarProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  markers?: readonly CalendarMarker[];
  className?: string;
}

const MARKER_TONE = {
  primary: 'bg-ui-primary',
  secondary: 'bg-ui-secondary',
  success: 'bg-ui-success',
  warning: 'bg-ui-warning',
  danger: 'bg-ui-danger',
  info: 'bg-ui-info',
} as const;

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function Calendar({
  value: controlledValue,
  defaultValue = null,
  onChange,
  minDate,
  maxDate,
  markers = [],
  className,
}: CalendarProps) {
  const [internalValue, setInternalValue] = useState<Date | null>(defaultValue);
  const selected = controlledValue !== undefined ? controlledValue : internalValue;
  const [viewDate, setViewDate] = useState<Date>(() => selected ?? new Date());

  const markerMap = useMemo(() => {
    const map = new Map<string, CalendarMarker[]>();
    for (const m of markers) {
      const key = typeof m.date === 'string' ? m.date : toIsoDateString(m.date);
      const list = map.get(key) ?? [];
      list.push(m);
      map.set(key, list);
    }
    return map;
  }, [markers]);

  const cells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const result: (Date | null)[] = [];
    for (let i = 0; i < firstDay; i += 1) result.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) result.push(new Date(year, month, d));
    return result;
  }, [viewDate]);

  const [today] = useState<Date>(() => startOfDay(new Date()));

  const handleSelect = (day: Date) => {
    if (controlledValue === undefined) setInternalValue(day);
    onChange?.(day);
  };

  return (
    <div className={cn('w-full ui-raised min-w-0 rounded-2xl p-4 ', className)}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}
            className="rounded-lg p-1.5 text-ui-muted transition-colors hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}
            className="rounded-lg p-1.5 text-ui-muted transition-colors hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </div>

        <h3 className="text-sm font-semibold text-ui-text">
          {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
        </h3>

        <button
          type="button"
          onClick={() => {
            setViewDate(today);
            handleSelect(today);
          }}
          className="rounded-lg border border-ui-line px-2.5 py-1 text-xs font-medium text-ui-text transition-colors hover:border-ui-primary/40 hover:bg-ui-surface-subtle cursor-pointer"
        >
          Today
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wide text-ui-muted">
        {WEEKDAYS.map((day) => (
          <span key={day} className="py-1.5">
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((date, idx) => {
          if (!date) return <span key={`empty-${idx}`} />;
          const key = toIsoDateString(date);
          const dayMarkers = markerMap.get(key) ?? [];
          const t = startOfDay(date).getTime();
          const isDisabled =
            (minDate !== undefined && t < startOfDay(minDate).getTime()) ||
            (maxDate !== undefined && t > startOfDay(maxDate).getTime());
          const isSelected = isSameDay(date, selected);
          const isToday = isSameDay(date, today);

          return (
            <button
              key={key}
              type="button"
              disabled={isDisabled}
              title={dayMarkers.map((m) => m.label).filter(Boolean).join(', ') || undefined}
              onClick={() => handleSelect(date)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-xs font-medium transition-colors',
                isDisabled
                  ? 'cursor-not-allowed text-ui-muted/35'
                  : 'cursor-pointer hover:bg-ui-primary/10 text-ui-text',
                isToday && !isSelected && 'border border-ui-secondary font-semibold text-ui-primary',
                isSelected && 'bg-ui-primary-gradient text-ui-primary-foreground shadow-xs',
              )}
            >
              <span>{date.getDate()}</span>
              <span className="flex h-1.5 items-center gap-0.5">
                {dayMarkers.slice(0, 3).map((m, mIdx) => (
                  <span
                    key={mIdx}
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      isSelected ? 'bg-ui-secondary-hover' : MARKER_TONE[m.tone ?? 'secondary'],
                    )}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
