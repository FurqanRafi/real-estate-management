'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type SkeletonVariant = 'text' | 'circular' | 'rectangular' | 'rounded';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
  /** Render multiple stacked skeleton lines (useful for text blocks) */
  lines?: number;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  text: 'h-4 w-full rounded',
  circular: 'rounded-full',
  rectangular: 'rounded-none',
  rounded: 'rounded-lg',
};

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ variant = 'rounded', width, height, lines, className, style, ...props }, ref) => {
    if (lines && lines > 1) {
      return (
        <div ref={ref} className={cn('flex flex-col gap-2', className)} aria-hidden="true" {...props}>
          {Array.from({ length: lines }, (_, idx) => (
            <div
              key={idx}
              style={{
                width: idx === lines - 1 ? '75%' : width,
                height,
                ...style,
              }}
              className={cn('animate-pulse bg-ui-line/80', VARIANT_CLASSES[variant])}
            />
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        aria-hidden="true"
        style={{ width, height, ...style }}
        className={cn('animate-pulse bg-ui-line/80', VARIANT_CLASSES[variant], className)}
        {...props}
      />
    );
  },
);

Skeleton.displayName = 'Skeleton';
