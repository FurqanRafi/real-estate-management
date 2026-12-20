'use client';

import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Avatar } from './Avatar';
import { EmptyState } from './EmptyState';

export type ActivityTone = 'default' | 'success' | 'warning' | 'danger' | 'info';

export interface ActivityFeedItem {
  id: string;
  actor: string;
  actorAvatar?: string | null;
  action: ReactNode;
  target?: ReactNode;
  description?: ReactNode;
  timestamp: string;
  tone?: ActivityTone;
  badge?: ReactNode;
}

export interface ActivityFeedProps {
  items: readonly ActivityFeedItem[];
  title?: string;
  headerAction?: ReactNode;
  emptyMessage?: string;
  onItemClick?: (item: ActivityFeedItem) => void;
  className?: string;
}

const DOT_TONE: Record<ActivityTone, string> = {
  default: 'bg-ui-primary',
  success: 'bg-ui-success',
  warning: 'bg-ui-warning',
  danger: 'bg-ui-danger',
  info: 'bg-ui-info',
};

export function ActivityFeed({
  items,
  title,
  headerAction,
  emptyMessage = 'No recent activity yet.',
  onItemClick,
  className,
}: ActivityFeedProps) {
  return (
    <div className={cn('ui-raised min-w-0 rounded-2xl', className)}>
      {(title || headerAction) && (
        <div className="flex items-center justify-between gap-2 border-b border-ui-line px-5 py-3.5">
          {title && <h3 className="text-sm font-semibold text-ui-text">{title}</h3>}
          {headerAction}
        </div>
      )}

      {items.length === 0 ? (
        <EmptyState title="No Activity" description={emptyMessage} className="py-8" />
      ) : (
        <ul className="divide-y divide-ui-line">
          {items.map((item) => (
            <li
              key={item.id}
              onClick={onItemClick ? () => onItemClick(item) : undefined}
              className={cn(
                'flex items-start gap-3 px-5 py-3.5 transition-colors',
                onItemClick && 'cursor-pointer hover:bg-ui-surface-subtle',
              )}
            >
              <div className="relative shrink-0">
                <Avatar name={item.actor} src={item.actorAvatar} size="sm" />
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-ui-card',
                    DOT_TONE[item.tone ?? 'default'],
                  )}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm text-ui-text">
                    <span className="font-semibold">{item.actor}</span>{' '}
                    <span className="text-ui-muted">{item.action}</span>
                    {item.target && (
                      <>
                        {' '}
                        <span className="font-medium text-ui-primary">{item.target}</span>
                      </>
                    )}
                  </p>
                  <span className="shrink-0 text-[11px] text-ui-muted">{item.timestamp}</span>
                </div>

                {item.description && (
                  <p className="mt-1 text-xs leading-relaxed text-ui-muted">{item.description}</p>
                )}

                {item.badge && <div className="mt-1.5">{item.badge}</div>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
