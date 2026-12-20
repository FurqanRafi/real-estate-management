'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { CloseIcon } from '../icons/Icons';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Shows a small status indicator dot before the label */
  dot?: boolean;
  /** Renders a removable close button when provided */
  onClose?: () => void;
  closeLabel?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-ui-primary/10 text-ui-primary border-ui-primary/20',
  success: 'bg-ui-success-bg text-ui-success-text border-ui-success-border',
  warning: 'bg-ui-warning-bg text-ui-warning-text border-ui-warning-border',
  danger: 'bg-ui-danger-bg text-ui-danger-text border-ui-danger-border',
  info: 'bg-ui-info-bg text-ui-info-text border-ui-info-border',
  outline: 'bg-transparent text-ui-text border-ui-line',
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-ui-secondary',
  success: 'bg-ui-success',
  warning: 'bg-ui-warning',
  danger: 'bg-ui-danger',
  info: 'bg-ui-info',
  outline: 'bg-ui-muted',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-0.5 text-xs gap-1.5',
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant = 'default',
      size = 'md',
      dot = false,
      onClose,
      closeLabel = 'Remove badge',
      className,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-full border font-medium leading-tight whitespace-nowrap',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        {dot && (
          <span
            aria-hidden="true"
            className={cn('h-1.5 w-1.5 shrink-0 rounded-full', DOT_CLASSES[variant])}
          />
        )}
        <span>{children}</span>
        {onClose && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={closeLabel}
            className="-mr-0.5 inline-flex items-center justify-center rounded-full p-0.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ui-ring cursor-pointer"
          >
            <CloseIcon className="h-3 w-3" />
          </button>
        )}
      </span>
    );
  },
);

Badge.displayName = 'Badge';
