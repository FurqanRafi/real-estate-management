'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type SpinnerTone = 'primary' | 'secondary' | 'current' | 'muted';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  tone?: SpinnerTone;
  label?: string;
}

const SIZE_CLASSES: Record<SpinnerSize, string> = {
  xs: 'h-3.5 w-3.5 border-[1.75px]',
  sm: 'h-4 w-4 border-2',
  md: 'h-5 w-5 border-2',
  lg: 'h-7 w-7 border-[2.5px]',
  xl: 'h-10 w-10 border-[3px]',
};

const TONE_CLASSES: Record<SpinnerTone, string> = {
  primary: 'border-ui-primary/25 border-t-ui-primary',
  secondary: 'border-ui-secondary/25 border-t-ui-secondary',
  current: 'border-current/25 border-t-current',
  muted: 'border-ui-muted/25 border-t-ui-muted',
};

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ size = 'md', tone = 'primary', label = 'Loading', className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        role="status"
        aria-label={label}
        className={cn(
          'inline-block shrink-0 animate-spin rounded-full',
          SIZE_CLASSES[size],
          TONE_CLASSES[tone],
          className,
        )}
        {...props}
      />
    );
  },
);

Spinner.displayName = 'Spinner';
