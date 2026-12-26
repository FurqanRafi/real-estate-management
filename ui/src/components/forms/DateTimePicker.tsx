'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { cn } from '../../utils/cn';
import { formatDateTime as defaultFormatDateTime } from '../../utils/formatters';
import { useClickOutside } from '../../hooks/useClickOutside';
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CloseIcon,
} from '../icons/Icons';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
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

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isDayOutOfRange(date: Date, minDate?: Date, maxDate?: Date): boolean {
  const day = startOfDay(date).getTime();
  if (minDate && day < startOfDay(minDate).getTime()) return true;
  if (maxDate && day > startOfDay(maxDate).getTime()) return true;
  return false;
}

function clampDateTime(date: Date, minDate?: Date, maxDate?: Date): Date {
  if (minDate && date.getTime() < minDate.getTime()) return new Date(minDate.getTime());
  if (maxDate && date.getTime() > maxDate.getTime()) return new Date(maxDate.getTime());
  return date;
}

function buildCalendarDays(year: number, month: number): (Date | null)[] {
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d));
  return cells;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export type TimeFormat = '12h' | '24h';

export interface DateTimePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  /** 12-hour (AM/PM) or 24-hour clock format */
  timeFormat?: TimeFormat;
  /** Minute increment interval (e.g. 1, 5, 10, 15, 30) */
  minuteStep?: number;
  label?: string;
  placeholder?: string;
  error?: string;
  helperText?: string;
  clearable?: boolean;
  disabled?: boolean;
  required?: boolean;
  formatDisplay?: (date: Date) => string;
  className?: string;
  containerClassName?: string;
  id?: string;
}

export const DateTimePicker = forwardRef<HTMLButtonElement, DateTimePickerProps>(
  (
    {
      value: controlledValue,
      defaultValue = null,
      onChange,
      minDate,
      maxDate,
      timeFormat = '12h',
      minuteStep = 5,
      label,
      placeholder = 'Select date & time',
      error,
      helperText,
      clearable = true,
      disabled = false,
      required = false,
      formatDisplay,
      className,
      containerClassName,
      id,
    },
    ref,
  ) => {
    const generatedId = useId();
    const triggerId = id ?? generatedId;
    const errorId = `${triggerId}-error`;
    const helperId = `${triggerId}-helper`;

    const [internalValue, setInternalValue] = useState<Date | null>(defaultValue);
    const selectedDate = controlledValue !== undefined ? controlledValue : internalValue;

    const [isOpen, setIsOpen] = useState(false);
    const [viewDate, setViewDate] = useState<Date>(() => selectedDate ?? new Date());
    const containerRef = useRef<HTMLDivElement>(null);

    const close = useCallback(() => setIsOpen(false), []);
    useClickOutside(containerRef, close, isOpen);

    useEffect(() => {
      if (!isOpen) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.preventDefault();
          close();
        }
      };
      document.addEventListener('keydown', onKey, true);
      return () => document.removeEventListener('keydown', onKey, true);
    }, [isOpen, close]);

    const days = useMemo(
      () => buildCalendarDays(viewDate.getFullYear(), viewDate.getMonth()),
      [viewDate],
    );

    const safeStep = Math.max(1, Math.min(30, Math.floor(minuteStep)));
    const minuteOptions = useMemo(() => {
      const list: number[] = [];
      for (let m = 0; m < 60; m += safeStep) list.push(m);
      return list;
    }, [safeStep]);

    const hourOptions = useMemo(() => {
      if (timeFormat === '24h') {
        return Array.from({ length: 24 }, (_, i) => i);
      }
      return Array.from({ length: 12 }, (_, i) => i + 1);
    }, [timeFormat]);

    const commitDate = (next: Date | null) => {
      const resolved = next ? clampDateTime(next, minDate, maxDate) : null;
      if (controlledValue === undefined) {
        setInternalValue(resolved);
      }
      onChange?.(resolved);
    };

    const currentHours24 = selectedDate ? selectedDate.getHours() : 9;
    const currentMinutes = selectedDate ? selectedDate.getMinutes() : 0;
    const currentPeriod: 'AM' | 'PM' = currentHours24 >= 12 ? 'PM' : 'AM';
    const currentDisplayHour =
      timeFormat === '24h'
        ? currentHours24
        : currentHours24 % 12 === 0
          ? 12
          : currentHours24 % 12;

    const handleDaySelect = (day: Date) => {
      const next = new Date(
        day.getFullYear(),
        day.getMonth(),
        day.getDate(),
        currentHours24,
        currentMinutes,
        0,
        0,
      );
      commitDate(next);
    };

    const updateTime = (hours24: number, minutes: number) => {
      const base = selectedDate ?? new Date(viewDate.getFullYear(), viewDate.getMonth(), viewDate.getDate());
      const next = new Date(
        base.getFullYear(),
        base.getMonth(),
        base.getDate(),
        hours24,
        minutes,
        0,
        0,
      );
      commitDate(next);
    };

    const handleHourSelect = (hour: number) => {
      if (timeFormat === '24h') {
        updateTime(hour, currentMinutes);
        return;
      }
      let hours24 = hour % 12;
      if (currentPeriod === 'PM') hours24 += 12;
      updateTime(hours24, currentMinutes);
    };

    const handlePeriodChange = (period: 'AM' | 'PM') => {
      if (period === currentPeriod) return;
      const hours24 = period === 'PM' ? (currentHours24 % 12) + 12 : currentHours24 % 12;
      updateTime(hours24, currentMinutes);
    };

    const formatted = selectedDate
      ? formatDisplay
        ? formatDisplay(selectedDate)
        : defaultFormatDateTime(selectedDate, timeFormat)
      : '';

    const today = startOfDay(new Date());
    const useFloating = Boolean(label);
    const isFloating = isOpen || Boolean(formatted);

    return (
      <div
        ref={containerRef}
        className={cn('relative flex w-full flex-col gap-1.5', useFloating && 'pt-1', containerClassName)}
      >
        <div className="relative">
          <button
            ref={ref}
            id={triggerId}
            type="button"
            disabled={disabled}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            data-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            onClick={() => {
              if (disabled) return;
              if (!isOpen && selectedDate) setViewDate(selectedDate);
              setIsOpen((prev) => !prev);
            }}
            className={cn(
              'flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-ui-card px-3.5 text-left text-sm ui-well transition-all duration-200 cursor-pointer',
              'focus:outline-none focus:ring-4',
              'disabled:cursor-not-allowed disabled:bg-ui-bg disabled:opacity-65',
              error
                ? 'border-ui-danger focus:border-ui-danger focus:ring-ui-danger/15'
                : cn(
                    'border-ui-line hover:border-ui-primary/45 focus:border-ui-primary focus:ring-ui-primary/12',
                    isOpen && 'border-ui-primary ring-4 ring-ui-primary/12',
                  ),
              className,
            )}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <CalendarIcon className={cn('h-4 w-4 shrink-0 transition-colors', isOpen ? 'text-ui-primary' : 'text-ui-muted')} />
              <span className={cn('truncate', formatted ? 'text-ui-text' : 'text-ui-muted/65')}>
                {formatted || (useFloating && !isOpen ? '' : placeholder)}
              </span>
            </span>

            {clearable && selectedDate && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Clear date and time"
                onClick={(e) => {
                  e.stopPropagation();
                  commitDate(null);
                }}
                className="rounded p-0.5 text-ui-muted hover:bg-ui-surface-subtle hover:text-ui-text"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </span>
            )}
          </button>

          {useFloating && label && (
            <label
              htmlFor={triggerId}
              className={cn(
                'pointer-events-none absolute z-10 origin-left select-none transition-all duration-200 ease-out',
                isFloating
                  ? '-top-2.5 left-3 translate-y-0 rounded-sm bg-ui-card px-1.5 text-[11px] font-semibold leading-none tracking-wide'
                  : 'top-1/2 left-10 -translate-y-1/2 bg-transparent px-0 text-sm font-normal',
                error
                  ? 'text-ui-danger'
                  : isOpen
                    ? 'text-ui-primary'
                    : 'text-ui-muted',
                disabled && 'opacity-65',
              )}
            >
              {label}
              {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
            </label>
          )}

          {isOpen && (
            <div
              role="dialog"
              aria-label="Choose date and time"
              className="absolute left-0 z-40 mt-1.5 flex w-auto max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-ui-line bg-ui-card shadow-lg animate-[ui-scale-in_120ms_ease-out] sm:flex-row"
            >
              {/* Calendar Section */}
              <div className="w-72 p-3">
                <div className="mb-2.5 flex items-center justify-between">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() =>
                      setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))
                    }
                    className="rounded-lg p-1.5 text-ui-muted hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                  </button>

                  <span className="text-sm font-semibold text-ui-text">
                    {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
                  </span>

                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() =>
                      setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))
                    }
                    className="rounded-lg p-1.5 text-ui-muted hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
                  >
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-semibold text-ui-muted">
                  {WEEKDAYS.map((day) => (
                    <span key={day} className="py-1">
                      {day}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-0.5">
                  {days.map((date, idx) => {
                    if (!date) return <span key={`empty-${idx}`} />;
                    const disabledDay = isDayOutOfRange(date, minDate, maxDate);
                    const isSelected = isSameDay(date, selectedDate);
                    const isToday = isSameDay(date, today);

                    return (
                      <button
                        key={date.toISOString()}
                        type="button"
                        disabled={disabledDay}
                        onClick={() => handleDaySelect(date)}
                        className={cn(
                          'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors',
                          disabledDay
                            ? 'cursor-not-allowed text-ui-muted/35'
                            : 'cursor-pointer hover:bg-ui-primary/10 text-ui-text',
                          isToday && !isSelected && 'border border-ui-secondary text-ui-primary',
                          isSelected &&
                            'bg-ui-primary text-ui-primary-foreground hover:bg-ui-primary-hover',
                        )}
                      >
                        {date.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Section */}
              <div className="flex flex-col border-t border-ui-line bg-ui-surface-subtle/50 p-3 sm:w-48 sm:border-t-0 sm:border-l">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ui-text">
                  <ClockIcon className="h-3.5 w-3.5 text-ui-secondary" />
                  <span>Time</span>
                  <span className="ml-auto font-mono text-[11px] text-ui-muted">
                    {pad2(currentDisplayHour)}:{pad2(currentMinutes)}
                    {timeFormat === '12h' ? ` ${currentPeriod}` : ''}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="flex flex-col">
                    <span className="mb-1 text-center text-[10px] font-semibold uppercase tracking-wider text-ui-muted">
                      Hr
                    </span>
                    <div className="flex max-h-44 flex-col gap-0.5 overflow-y-auto pr-0.5">
                      {hourOptions.map((hr) => {
                        const active = hr === currentDisplayHour;
                        return (
                          <button
                            key={hr}
                            type="button"
                            onClick={() => handleHourSelect(hr)}
                            className={cn(
                              'rounded-md py-1 text-center text-xs font-medium tabular-nums transition-colors cursor-pointer',
                              active
                                ? 'bg-ui-primary text-ui-primary-foreground'
                                : 'text-ui-text hover:bg-ui-primary/10',
                            )}
                          >
                            {pad2(hr)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <span className="mb-1 text-center text-[10px] font-semibold uppercase tracking-wider text-ui-muted">
                      Min
                    </span>
                    <div className="flex max-h-44 flex-col gap-0.5 overflow-y-auto pr-0.5">
                      {minuteOptions.map((min) => {
                        const active = min === currentMinutes;
                        return (
                          <button
                            key={min}
                            type="button"
                            onClick={() => updateTime(currentHours24, min)}
                            className={cn(
                              'rounded-md py-1 text-center text-xs font-medium tabular-nums transition-colors cursor-pointer',
                              active
                                ? 'bg-ui-primary text-ui-primary-foreground'
                                : 'text-ui-text hover:bg-ui-primary/10',
                            )}
                          >
                            {pad2(min)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {timeFormat === '12h' && (
                  <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg border border-ui-line bg-ui-card p-0.5">
                    {(['AM', 'PM'] as const).map((period) => (
                      <button
                        key={period}
                        type="button"
                        onClick={() => handlePeriodChange(period)}
                        className={cn(
                          'rounded-md py-1 text-xs font-semibold transition-colors cursor-pointer',
                          currentPeriod === period
                            ? 'bg-ui-secondary text-ui-secondary-foreground shadow-xs'
                            : 'text-ui-muted hover:text-ui-text',
                        )}
                      >
                        {period}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between border-t border-ui-line pt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      now.setSeconds(0, 0);
                      setViewDate(now);
                      commitDate(now);
                    }}
                    className="text-xs font-medium text-ui-secondary hover:underline cursor-pointer"
                  >
                    Now
                  </button>
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-md bg-ui-primary px-2.5 py-1 text-xs font-medium text-ui-primary-foreground hover:bg-ui-primary-hover cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-ui-danger">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-ui-muted">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

DateTimePicker.displayName = 'DateTimePicker';
