'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon, title, description, action, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center justify-center rounded-xl px-6 py-12 text-center',
          className,
        )}
        {...props}
      >
        {icon && (
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ui-primary/8 text-ui-primary">
            {icon}
          </div>
        )}
        <h3 className="text-base font-semibold text-ui-text">{title}</h3>
        {description && (
          <p className="mt-1 max-w-sm text-sm text-ui-muted">{description}</p>
        )}
        {action && <div className="mt-4">{action}</div>}
      </div>
    );
  },
);

EmptyState.displayName = 'EmptyState';
