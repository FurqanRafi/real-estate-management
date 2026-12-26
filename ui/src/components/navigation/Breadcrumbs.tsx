'use client';

import { forwardRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { safeUrl } from '../../utils/safeUrl';
import { cn } from '../../utils/cn';
import { ChevronRightIcon, HomeIcon } from '../icons/Icons';

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
}

export type BreadcrumbsVariant = 'default' | 'contained' | 'pill';
export type BreadcrumbsSize = 'sm' | 'md';

export interface BreadcrumbsProps extends HTMLAttributes<HTMLElement> {
  items: readonly BreadcrumbItem[];
  separator?: ReactNode;
  variant?: BreadcrumbsVariant;
  size?: BreadcrumbsSize;
  /** Collapses middle items into an interactive ellipsis button when item count exceeds maxItems */
  maxItems?: number;
  /** Prepends a subtle home icon to the first breadcrumb item if it has no custom icon */
  showHomeIcon?: boolean;
}

const SIZE_CLASSES: Record<BreadcrumbsSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
};

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  (
    {
      items,
      separator,
      variant = 'default',
      size = 'md',
      maxItems,
      showHomeIcon = false,
      className,
      ...props
    },
    ref,
  ) => {
    const [expanded, setExpanded] = useState(false);

    const shouldCollapse =
      !expanded && maxItems !== undefined && maxItems >= 2 && items.length > maxItems;

    const visibleItems: Array<BreadcrumbItem | 'ellipsis'> = shouldCollapse
      ? [items[0], 'ellipsis', ...items.slice(items.length - (maxItems - 1))]
      : [...items];

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={cn(
          'w-full',
          variant === 'contained' &&
            'inline-flex w-auto rounded-lg border border-ui-line bg-ui-surface-subtle px-3.5 py-2',
          className,
        )}
        {...props}
      >
        <ol className={cn('flex flex-wrap items-center gap-1.5', SIZE_CLASSES[size])}>
          {visibleItems.map((entry, idx) => {
            const isLast = idx === visibleItems.length - 1;

            if (entry === 'ellipsis') {
              return (
                <li key="breadcrumb-ellipsis" className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    aria-label="Show full breadcrumb path"
                    className="inline-flex items-center rounded-md px-1.5 py-0.5 font-medium text-ui-muted transition-colors hover:bg-ui-primary/10 hover:text-ui-primary cursor-pointer"
                  >
                    …
                  </button>
                  <span aria-hidden="true" className="inline-flex items-center text-ui-muted/60">
                    {separator ?? <ChevronRightIcon className="h-4 w-4" />}
                  </span>
                </li>
              );
            }

            const icon =
              entry.icon ??
              (idx === 0 && showHomeIcon ? <HomeIcon className="h-3.5 w-3.5" /> : null);

            const href = safeUrl(entry.href);
            const content = (
              <span className="inline-flex items-center gap-1.5">
                {icon && <span className="inline-flex shrink-0">{icon}</span>}
                <span>{entry.label}</span>
              </span>
            );

            const pillInteractiveClass =
              variant === 'pill' &&
              'rounded-full border border-ui-line bg-ui-card px-2.5 py-0.5 hover:border-ui-primary/40 hover:bg-ui-surface-subtle hover:no-underline';

            const pillCurrentClass =
              variant === 'pill' &&
              'rounded-full bg-ui-primary/10 px-2.5 py-0.5 text-ui-primary';

            return (
              <li key={idx} className="inline-flex items-center gap-1.5">
                {isLast ? (
                  <span
                    aria-current="page"
                    className={cn('font-semibold text-ui-text', pillCurrentClass)}
                  >
                    {content}
                  </span>
                ) : href ? (
                  <a
                    href={href}
                    onClick={entry.onClick}
                    className={cn(
                      'text-ui-muted transition-colors hover:text-ui-primary hover:underline',
                      pillInteractiveClass,
                    )}
                  >
                    {content}
                  </a>
                ) : entry.onClick ? (
                  <button
                    type="button"
                    onClick={entry.onClick}
                    className={cn(
                      'text-ui-muted transition-colors hover:text-ui-primary hover:underline cursor-pointer',
                      pillInteractiveClass,
                    )}
                  >
                    {content}
                  </button>
                ) : (
                  <span className={cn('text-ui-muted', variant === 'pill' && 'rounded-full bg-ui-surface-subtle px-2.5 py-0.5')}>
                    {content}
                  </span>
                )}

                {!isLast && (
                  <span aria-hidden="true" className="inline-flex items-center text-ui-muted/60">
                    {separator ?? <ChevronRightIcon className="h-4 w-4" />}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  },
);

Breadcrumbs.displayName = 'Breadcrumbs';
