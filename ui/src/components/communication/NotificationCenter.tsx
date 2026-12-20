'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import { useClickOutside } from '../../hooks/useClickOutside';
import { Badge } from '../data-display/Badge';
import { EmptyState } from '../data-display/EmptyState';
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoCircleIcon,
} from '../icons/Icons';

export type NotificationTone = 'info' | 'success' | 'warning' | 'danger';

export interface NotificationItem {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  read: boolean;
  tone?: NotificationTone;
  category?: string;
}

export interface NotificationCenterProps {
  notifications: readonly NotificationItem[];
  /** "popover" renders a bell trigger with dropdown panel; "panel" renders inline */
  mode?: 'popover' | 'panel';
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onDismiss?: (id: string) => void;
  onItemClick?: (item: NotificationItem) => void;
  className?: string;
}

function BellIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 8a5 5 0 0 0-10 0c0 4-1.5 5.5-2 6h14c-.5-.5-2-2-2-6Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 16.5a1.5 1.5 0 0 0 3 0" />
    </svg>
  );
}

function ToneIcon({ tone }: { tone: NotificationTone }) {
  switch (tone) {
    case 'success':
      return <CheckCircleIcon className="h-4 w-4 text-ui-success" />;
    case 'warning':
      return <AlertTriangleIcon className="h-4 w-4 text-ui-warning" />;
    case 'danger':
      return <AlertCircleIcon className="h-4 w-4 text-ui-danger" />;
    default:
      return <InfoCircleIcon className="h-4 w-4 text-ui-info" />;
  }
}

export function NotificationCenter({
  notifications,
  mode = 'popover',
  onMarkAsRead,
  onMarkAllAsRead,
  onDismiss,
  onItemClick,
  className,
}: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useClickOutside(containerRef, close, mode === 'popover' && open);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const visibleItems = useMemo(
    () => (filter === 'unread' ? notifications.filter((n) => !n.read) : notifications),
    [notifications, filter],
  );

  const panelContent = (
    <div
      className={cn(
        'flex w-full flex-col overflow-hidden rounded-xl border border-ui-line bg-ui-card shadow-lg',
        mode === 'popover' ? 'w-92 max-w-[calc(100vw-2rem)]' : 'shadow-xs',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-ui-line px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-ui-text">Notifications</h3>
          {unreadCount > 0 && (
            <Badge variant="default" size="sm">
              {unreadCount} unread
            </Badge>
          )}
        </div>
        {unreadCount > 0 && onMarkAllAsRead && (
          <button
            type="button"
            onClick={onMarkAllAsRead}
            className="text-xs font-medium text-ui-secondary hover:underline cursor-pointer"
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 border-b border-ui-line bg-ui-surface-subtle/60 px-3 py-1.5 text-xs">
        {(['all', 'unread'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              'rounded-md px-2.5 py-1 font-medium capitalize transition-colors cursor-pointer',
              filter === tab
                ? 'bg-ui-primary text-ui-primary-foreground'
                : 'text-ui-muted hover:text-ui-text',
            )}
          >
            {tab} {tab === 'unread' ? `(${unreadCount})` : `(${notifications.length})`}
          </button>
        ))}
      </div>

      <ul className="max-h-96 divide-y divide-ui-line overflow-y-auto">
        {visibleItems.length === 0 ? (
          <li>
            <EmptyState
              title="All caught up"
              description={
                filter === 'unread'
                  ? 'You have no unread notifications.'
                  : 'No notifications to display.'
              }
              className="py-8"
            />
          </li>
        ) : (
          visibleItems.map((item) => (
            <li
              key={item.id}
              onClick={() => {
                if (!item.read) onMarkAsRead?.(item.id);
                onItemClick?.(item);
              }}
              className={cn(
                'group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-ui-surface-subtle cursor-pointer',
                !item.read && 'bg-ui-primary/[0.03]',
              )}
            >
              <span className="mt-0.5 shrink-0">
                <ToneIcon tone={item.tone ?? 'info'} />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn('text-sm leading-snug text-ui-text', !item.read && 'font-semibold')}>
                    {item.title}
                  </p>
                  {!item.read && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ui-secondary" />
                  )}
                </div>
                {item.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-ui-muted">{item.description}</p>
                )}
                <div className="mt-1 flex items-center gap-2 text-[11px] text-ui-muted">
                  <span>{item.timestamp}</span>
                  {item.category && (
                    <Badge variant="outline" size="sm">
                      {item.category}
                    </Badge>
                  )}
                </div>
              </div>

              {onDismiss && (
                <button
                  type="button"
                  aria-label={`Dismiss ${item.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDismiss(item.id);
                  }}
                  className="shrink-0 rounded p-1 text-ui-muted opacity-0 transition-opacity hover:bg-ui-card hover:text-ui-text group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );

  if (mode === 'panel') return panelContent;

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        type="button"
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="relative inline-flex ui-raised h-10 w-10 items-center justify-center rounded-full text-ui-text transition-colors hover:border-ui-primary/40 hover:bg-ui-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring cursor-pointer"
      >
        <BellIcon className="h-4.5 w-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-ui-secondary px-1 text-[10px] font-bold text-ui-secondary-foreground shadow-xs">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed top-16 right-4 z-50 sm:absolute sm:right-0 sm:top-full mt-2 animate-[ui-scale-in_120ms_ease-out]">
          {panelContent}
        </div>
      )}
    </div>
  );
}
