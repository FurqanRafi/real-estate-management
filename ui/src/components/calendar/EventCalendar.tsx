'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { formatDate, toIsoDateString } from '../../utils/formatters';
import { Badge } from '../data-display/Badge';
import { Button } from '../primitives/Button';
import { ChevronLeftIcon, ChevronRightIcon } from '../icons/Icons';

export type RealEstateEventCategory = 'viewing' | 'open-house' | 'inspection' | 'closing' | 'renewal';
/** Alias retained for backwards compatibility */
export type AcademicEventCategory = RealEstateEventCategory;

export interface CalendarEvent {
  id: string;
  title: string;
  date: Date | string;
  time?: string;
  category: RealEstateEventCategory;
  property?: string;
  location?: string;
  description?: string;
}

export interface EventCalendarProps {
  events: readonly CalendarEvent[];
  initialDate?: Date;
  defaultView?: 'month' | 'agenda';
  onEventClick?: (event: CalendarEvent) => void;
  onDateClick?: (date: Date) => void;
  toolbarAction?: ReactNode;
  className?: string;
}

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

const CATEGORY_META: Record<
  RealEstateEventCategory,
  { label: string; chip: string; badgeVariant: 'default' | 'info' | 'warning' | 'danger' | 'success' }
> = {
  viewing: {
    label: 'Property Viewing',
    chip: 'bg-ui-info-bg text-ui-info-text border-ui-info-border',
    badgeVariant: 'info',
  },
  'open-house': {
    label: 'Open House',
    chip: 'bg-ui-primary/10 text-ui-primary border-ui-primary/20',
    badgeVariant: 'default',
  },
  inspection: {
    label: 'Inspection',
    chip: 'bg-ui-warning-bg text-ui-warning-text border-ui-warning-border',
    badgeVariant: 'warning',
  },
  closing: {
    label: 'Escrow Closing',
    chip: 'bg-ui-success-bg text-ui-success-text border-ui-success-border',
    badgeVariant: 'success',
  },
  renewal: {
    label: 'Lease Deadline',
    chip: 'bg-ui-danger-bg text-ui-danger-text border-ui-danger-border',
    badgeVariant: 'danger',
  },
};

function toDateKey(d: Date | string): string {
  return typeof d === 'string' ? d.slice(0, 10) : toIsoDateString(d);
}

function parseDate(d: Date | string): Date {
  if (d instanceof Date) return d;
  const [y, m, day] = d.slice(0, 10).split('-').map(Number);
  return new Date(y, (m || 1) - 1, day || 1);
}

export function EventCalendar({
  events,
  initialDate,
  defaultView = 'month',
  onEventClick,
  onDateClick,
  toolbarAction,
  className,
}: EventCalendarProps) {
  const [viewDate, setViewDate] = useState<Date>(() => initialDate ?? new Date());
  const [view, setView] = useState<'month' | 'agenda'>(defaultView);
  const [activeCategories, setActiveCategories] = useState<RealEstateEventCategory[]>([
    'viewing',
    'open-house',
    'inspection',
    'closing',
    'renewal',
  ]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const filteredEvents = useMemo(
    () => events.filter((ev) => activeCategories.includes(ev.category)),
    [events, activeCategories],
  );

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of filteredEvents) {
      const key = toDateKey(ev.date);
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    }
    return map;
  }, [filteredEvents]);

  const cells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const result: (Date | null)[] = [];
    for (let i = 0; i < firstDay; i += 1) result.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) result.push(new Date(year, month, d));
    while (result.length % 7 !== 0) result.push(null);
    return result;
  }, [viewDate]);

  const monthEventsSorted = useMemo(() => {
    const y = viewDate.getFullYear();
    const m = viewDate.getMonth();
    return filteredEvents
      .filter((ev) => {
        const d = parseDate(ev.date);
        return d.getFullYear() === y && d.getMonth() === m;
      })
      .sort((a, b) => parseDate(a.date).getTime() - parseDate(b.date).getTime());
  }, [filteredEvents, viewDate]);

  const toggleCategory = (cat: RealEstateEventCategory) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const [todayKey] = useState<string>(() => toIsoDateString(new Date()));

  return (
    <div className={cn('overflow-hidden ui-raised min-w-0 rounded-2xl', className)}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ui-line px-4 py-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}
            className="rounded-lg border border-ui-line p-1.5 text-ui-muted hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}
            className="rounded-lg border border-ui-line p-1.5 text-ui-muted hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>
          <h3 className="ml-1 text-base font-semibold text-ui-text">
            {MONTHS[viewDate.getMonth()]} {viewDate.getFullYear()}
          </h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setViewDate(new Date())}
          >
            Today
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-ui-line bg-ui-bg p-0.5 text-xs">
            {(['month', 'agenda'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setView(mode)}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium capitalize transition-colors cursor-pointer',
                  view === mode
                    ? 'bg-ui-primary text-ui-primary-foreground shadow-xs'
                    : 'text-ui-muted hover:text-ui-text',
                )}
              >
                {mode}
              </button>
            ))}
          </div>
          {toolbarAction}
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-ui-line bg-ui-surface-subtle/60 px-4 py-2">
        {(Object.keys(CATEGORY_META) as RealEstateEventCategory[]).map((cat) => {
          const active = activeCategories.includes(cat);
          const meta = CATEGORY_META[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => toggleCategory(cat)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-opacity cursor-pointer',
                meta.chip,
                !active && 'opacity-35',
              )}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {view === 'month' ? (
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-7 border-b border-ui-line bg-ui-surface-subtle text-center text-[11px] font-semibold uppercase tracking-wide text-ui-muted">
              {WEEKDAYS.map((day) => (
                <div key={day} className="py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-ui-line">
              {cells.map((date, idx) => {
                if (!date) {
                  return <div key={`blank-${idx}`} className="min-h-26 bg-ui-bg/40 p-1.5" />;
                }
                const key = toIsoDateString(date);
                const dayEvents = eventsByDay.get(key) ?? [];
                const isToday = key === todayKey;

                return (
                  <div
                    key={key}
                    onClick={() => onDateClick?.(date)}
                    className={cn(
                      'min-h-26 p-1.5 transition-colors',
                      onDateClick && 'cursor-pointer hover:bg-ui-surface-subtle/70',
                    )}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span
                        className={cn(
                          'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                          isToday
                            ? 'bg-ui-secondary text-ui-secondary-foreground'
                            : 'text-ui-text',
                        )}
                      >
                        {date.getDate()}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="text-[10px] font-medium text-ui-muted">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEvent(ev);
                            onEventClick?.(ev);
                          }}
                          className={cn(
                            'w-full truncate rounded border px-1.5 py-0.5 text-left text-[11px] font-medium transition-opacity hover:opacity-85 cursor-pointer',
                            CATEGORY_META[ev.category].chip,
                          )}
                        >
                          {ev.time ? `${ev.time} ` : ''}
                          {ev.title}
                        </button>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="px-1 text-[10px] font-semibold text-ui-secondary">
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-ui-line">
          {monthEventsSorted.length === 0 ? (
            <li className="py-10 text-center text-sm text-ui-muted">
              No property tours or closings scheduled for this month.
            </li>
          ) : (
            monthEventsSorted.map((ev) => (
              <li
                key={ev.id}
                onClick={() => {
                  setSelectedEvent(ev);
                  onEventClick?.(ev);
                }}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-ui-surface-subtle cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-ui-text">{ev.title}</span>
                    <Badge variant={CATEGORY_META[ev.category].badgeVariant} size="sm">
                      {CATEGORY_META[ev.category].label}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ui-muted">
                    {formatDate(parseDate(ev.date))}
                    {ev.time ? ` • ${ev.time}` : ''}
                    {ev.property ? ` • ${ev.property}` : ''}
                    {ev.location ? ` • ${ev.location}` : ''}
                  </p>
                </div>
              </li>
            ))
          )}
        </ul>
      )}

      {selectedEvent && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ui-line bg-ui-surface-subtle px-4 py-3 text-xs">
          <div className="min-w-0">
            <span className="font-semibold text-ui-text">{selectedEvent.title}</span>
            <span className="mx-1.5 text-ui-muted">•</span>
            <span className="text-ui-muted">
              {formatDate(parseDate(selectedEvent.date))}
              {selectedEvent.time ? ` at ${selectedEvent.time}` : ''}
              {selectedEvent.property ? ` (${selectedEvent.property})` : ''}
            </span>
            {selectedEvent.description && (
              <p className="mt-0.5 text-ui-muted">{selectedEvent.description}</p>
            )}
          </div>
          <Button size="sm" variant="ghost" onClick={() => setSelectedEvent(null)}>
            Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}
