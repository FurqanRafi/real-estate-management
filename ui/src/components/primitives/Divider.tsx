'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  label?: ReactNode;
}

export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  ({ orientation = 'horizontal', label, className, ...props }, ref) => {
    if (orientation === 'vertical') {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation="vertical"
          className={cn('inline-block h-full min-h-4 w-px shrink-0 bg-ui-line', className)}
          {...props}
        />
      );
    }

    if (label) {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation="horizontal"
          className={cn('flex items-center gap-3 text-xs font-medium text-ui-muted', className)}
          {...props}
        >
          <span className="h-px flex-1 bg-ui-line" />
          <span className="shrink-0">{label}</span>
          <span className="h-px flex-1 bg-ui-line" />
        </div>
      );
    }

    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation="horizontal"
        className={cn('h-px w-full shrink-0 bg-ui-line', className)}
        {...props}
      />
    );
  },
);

Divider.displayName = 'Divider';
