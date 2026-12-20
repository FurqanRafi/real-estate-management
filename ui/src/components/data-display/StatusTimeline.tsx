'use client';

import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { AlertCircleIcon, CheckIcon } from '../icons/Icons';

export type TimelineStepStatus = 'completed' | 'current' | 'upcoming' | 'error' | 'warning';

export interface StatusTimelineItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  timestamp?: string;
  actor?: string;
  status: TimelineStepStatus;
  badge?: ReactNode;
}

export interface StatusTimelineProps {
  items: readonly StatusTimelineItem[];
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

const NODE_STYLES: Record<TimelineStepStatus, string> = {
  completed: 'border-ui-success bg-ui-success text-white',
  current: 'border-ui-secondary bg-ui-secondary text-ui-secondary-foreground ring-4 ring-ui-secondary/20',
  upcoming: 'border-ui-line bg-ui-card text-ui-muted',
  error: 'border-ui-danger bg-ui-danger text-white',
  warning: 'border-ui-warning bg-ui-warning text-white',
};

export function StatusTimeline({
  items,
  orientation = 'vertical',
  className,
}: StatusTimelineProps) {
  if (orientation === 'horizontal') {
    return (
      <ol
        aria-label="Status timeline"
        className={cn('flex w-full items-start overflow-x-auto pb-2', className)}
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.id} className="relative flex min-w-40 flex-1 flex-col items-center text-center">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-1/2 top-3.5 h-0.5 w-full',
                    item.status === 'completed' ? 'bg-ui-success' : 'bg-ui-line',
                  )}
                />
              )}
              <span
                className={cn(
                  'relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold',
                  NODE_STYLES[item.status],
                )}
              >
                {item.status === 'completed' ? (
                  <CheckIcon className="h-3.5 w-3.5" />
                ) : item.status === 'error' ? (
                  <AlertCircleIcon className="h-3.5 w-3.5" />
                ) : (
                  idx + 1
                )}
              </span>
              <div className="mt-2.5 px-2">
                <p className="text-xs font-semibold text-ui-text">{item.title}</p>
                {item.timestamp && <p className="mt-0.5 text-[11px] text-ui-muted">{item.timestamp}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol aria-label="Status timeline" className={cn('flex flex-col', className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <li key={item.id} className="relative flex gap-3.5 pb-6 last:pb-0">
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute left-3.5 top-7 bottom-0 w-0.5 -translate-x-1/2',
                  item.status === 'completed' ? 'bg-ui-success/60' : 'bg-ui-line',
                )}
              />
            )}

            <span
              className={cn(
                'relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold',
                NODE_STYLES[item.status],
              )}
            >
              {item.status === 'completed' ? (
                <CheckIcon className="h-3.5 w-3.5" />
              ) : item.status === 'error' ? (
                <AlertCircleIcon className="h-3.5 w-3.5" />
              ) : (
                idx + 1
              )}
            </span>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ui-text">{item.title}</span>
                  {item.badge}
                </div>
                {item.timestamp && (
                  <span className="text-xs text-ui-muted">{item.timestamp}</span>
                )}
              </div>
              {item.description && (
                <p className="mt-1 text-xs leading-relaxed text-ui-muted">{item.description}</p>
              )}
              {item.actor && (
                <p className="mt-1 text-[11px] font-medium text-ui-primary/80">By {item.actor}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
