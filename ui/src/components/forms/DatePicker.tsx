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
import { formatDate as defaultFormatDate } from '../../utils/formatters';
import { useClickOutside } from '../../hooks/useClickOutside';
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../icons/Icons';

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

function isDateDisabled(date: Date, minDate?: Date, maxDate?: Date): boolean {
  const day = startOfDay(date).getTime();
  if (minDate && day < startOfDay(minDate).getTime()) return true;
  if (maxDate && day > startOfDay(maxDate).getTime()) return true;
  return false;
}

function buildCalendarDays(year: number, month: number): (Date | null)[] {
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(new Date(year, month, d));
  }
  return cells;
}

export interface DatePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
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

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      value: controlledValue,
      defaultValue = null,
      onChange,
      minDate,
      maxDate,
      label,
      placeholder = 'Select date',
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

    const selectDate = (next: Date | null) => {
      if (controlledValue === undefined) {
        setInternalValue(next);
      }
      onChange?.(next);
      if (next) close();
    };

    const formatted = selectedDate
      ? formatDisplay
        ? formatDisplay(selectedDate)
        : defaultFormatDate(selectedDate)
      : '';

    const today = startOfDay(new Date());
    const useFloating = Boolean(label);
    const isFloating = isOpen || Boolean(formatted);

    return (
      <div ref={containerRef} className={cn('relative flex w-full flex-col gap-1.5', useFloating && 'pt-1', containerClassName)}>
        <div className="relative">
          <button
            ref={ref}
            id={triggerId}
            type="button"
            disabled={disabled}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            data-invalid={error ? true : undefined}
            aria-describedby={error || helperText ? triggerId + '-detail' : undefined}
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
                aria-label="Clear date"
                onClick={(e) => {
                  e.stopPropagation();
                  selectDate(null);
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
              aria-label="Choose date"
              className="absolute left-0 z-40 mt-1.5 w-72 rounded-xl border border-ui-line bg-ui-card p-3 shadow-lg animate-[ui-scale-in_120ms_ease-out]"
            >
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
                  const disabledDay = isDateDisabled(date, minDate, maxDate);
                  const isSelected = isSameDay(date, selectedDate);
                  const isToday = isSameDay(date, today);

                  return (
                    <button
                      key={date.toISOString()}
                      type="button"
                      disabled={disabledDay}
                      onClick={() => selectDate(date)}
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors',
                        disabledDay
                          ? 'cursor-not-allowed text-ui-muted/35'
                          : 'cursor-pointer hover:bg-ui-primary/10 text-ui-text',
                        isToday && !isSelected && 'border border-ui-secondary text-ui-primary',
                        isSelected && 'bg-ui-primary text-ui-primary-foreground hover:bg-ui-primary-hover',
                      )}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-ui-line pt-2">
                <button
                  type="button"
                  disabled={isDateDisabled(today, minDate, maxDate)}
                  onClick={() => selectDate(today)}
                  className="text-xs font-medium text-ui-secondary hover:underline disabled:opacity-40 cursor-pointer"
                >
                  Today
                </button>
                {clearable && selectedDate && (
                  <button
                    type="button"
                    onClick={() => selectDate(null)}
                    className="text-xs font-medium text-ui-muted hover:text-ui-text cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {error ? (
          <p id={triggerId + '-detail'} role="alert" className="text-xs font-medium text-ui-danger">
            {error}
          </p>
        ) : helperText ? (
          <p id={triggerId + '-detail'} className="text-xs text-ui-muted">{helperText}</p>
        ) : null}
      </div>
    );
  },
);

DatePicker.displayName = 'DatePicker';

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface DateRangePickerProps {
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
  minDate?: Date;
  maxDate?: Date;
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

export const DateRangePicker = forwardRef<HTMLButtonElement, DateRangePickerProps>(
  (
    {
      value: controlledValue,
      defaultValue = { start: null, end: null },
      onChange,
      minDate,
      maxDate,
      label,
      placeholder = 'Select date range',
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

    const [internalRange, setInternalRange] = useState<DateRange>(defaultValue);
    const range = controlledValue !== undefined ? controlledValue : internalRange;

    const [isOpen, setIsOpen] = useState(false);
    const [hoverDate, setHoverDate] = useState<Date | null>(null);
    const [viewDate, setViewDate] = useState<Date>(() => range.start ?? new Date());
    const containerRef = useRef<HTMLDivElement>(null);

    const close = useCallback(() => {
      setIsOpen(false);
      setHoverDate(null);
    }, []);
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

    const commitRange = (next: DateRange) => {
      if (controlledValue === undefined) {
        setInternalRange(next);
      }
      onChange?.(next);
    };

    const handleDayClick = (day: Date) => {
      if (!range.start || (range.start && range.end)) {
        commitRange({ start: day, end: null });
        return;
      }

      if (startOfDay(day).getTime() < startOfDay(range.start).getTime()) {
        commitRange({ start: day, end: range.start });
      } else {
        commitRange({ start: range.start, end: day });
      }
      close();
    };

    const fmt = (d: Date) => (formatDisplay ? formatDisplay(d) : defaultFormatDate(d));
    const displayText =
      range.start && range.end
        ? `${fmt(range.start)} – ${fmt(range.end)}`
        : range.start
          ? `${fmt(range.start)} – …`
          : '';

    const effectiveEnd = range.end ?? (range.start && hoverDate ? hoverDate : null);
    const rangeMinTime =
      range.start && effectiveEnd
        ? Math.min(startOfDay(range.start).getTime(), startOfDay(effectiveEnd).getTime())
        : null;
    const rangeMaxTime =
      range.start && effectiveEnd
        ? Math.max(startOfDay(range.start).getTime(), startOfDay(effectiveEnd).getTime())
        : null;

    const useFloating = Boolean(label);
    const isFloating = isOpen || Boolean(displayText);

    return (
      <div ref={containerRef} className={cn('relative flex w-full flex-col gap-1.5', useFloating && 'pt-1', containerClassName)}>
        <div className="relative">
          <button
            ref={ref}
            id={triggerId}
            type="button"
            disabled={disabled}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            data-invalid={error ? true : undefined}
            aria-describedby={error || helperText ? triggerId + '-detail' : undefined}
            onClick={() => {
              if (!disabled) setIsOpen((prev) => !prev);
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
              <span className={cn('truncate', displayText ? 'text-ui-text' : 'text-ui-muted/65')}>
                {displayText || (useFloating && !isOpen ? '' : placeholder)}
              </span>
            </span>

            {clearable && (range.start || range.end) && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Clear date range"
                onClick={(e) => {
                  e.stopPropagation();
                  commitRange({ start: null, end: null });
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
              aria-label="Choose date range"
              className="absolute left-0 z-40 mt-1.5 w-76 rounded-xl border border-ui-line bg-ui-card p-3 shadow-lg animate-[ui-scale-in_120ms_ease-out]"
            >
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

              <div className="grid grid-cols-7 gap-y-0.5">
                {days.map((date, idx) => {
                  if (!date) return <span key={`empty-${idx}`} />;
                  const disabledDay = isDateDisabled(date, minDate, maxDate);
                  const t = startOfDay(date).getTime();
                  const isStart = isSameDay(date, range.start);
                  const isEnd = isSameDay(date, range.end);
                  const isInRange =
                    rangeMinTime !== null &&
                    rangeMaxTime !== null &&
                    t > rangeMinTime &&
                    t < rangeMaxTime;

                  return (
                    <button
                      key={date.toISOString()}
                      type="button"
                      disabled={disabledDay}
                      onMouseEnter={() => !disabledDay && setHoverDate(date)}
                      onClick={() => handleDayClick(date)}
                      className={cn(
                        'flex h-8 w-full items-center justify-center text-xs font-medium transition-colors',
                        disabledDay
                          ? 'cursor-not-allowed text-ui-muted/35'
                          : 'cursor-pointer text-ui-text hover:bg-ui-primary/12',
                        isInRange && 'bg-ui-secondary/18 text-ui-primary',
                        (isStart || isEnd) &&
                          'rounded-lg bg-ui-primary text-ui-primary-foreground hover:bg-ui-primary-hover',
                        !isStart && !isEnd && !isInRange && 'rounded-lg',
                      )}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-ui-line pt-2 text-xs text-ui-muted">
                <span>
                  {!range.start
                    ? 'Pick start date'
                    : !range.end
                      ? 'Pick end date'
                      : 'Range selected'}
                </span>
                {clearable && (range.start || range.end) && (
                  <button
                    type="button"
                    onClick={() => commitRange({ start: null, end: null })}
                    className="font-medium text-ui-secondary hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {error ? (
          <p id={triggerId + '-detail'} role="alert" className="text-xs font-medium text-ui-danger">
            {error}
          </p>
        ) : helperText ? (
          <p id={triggerId + '-detail'} className="text-xs text-ui-muted">{helperText}</p>
        ) : null}
      </div>
    );
  },
);

DateRangePicker.displayName = 'DateRangePicker';
