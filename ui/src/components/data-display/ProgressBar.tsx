'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { clamp } from '../../utils/formatters';

export type ProgressTone = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
export type ProgressSize = 'sm' | 'md' | 'lg';

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Current value (0 to `max`) */
  value?: number;
  max?: number;
  variant?: 'linear' | 'circular';
  tone?: ProgressTone;
  size?: ProgressSize;
  label?: string;
  showValue?: boolean;
  indeterminate?: boolean;
}

const BAR_TONE: Record<ProgressTone, string> = {
  primary: 'bg-ui-primary-gradient',
  secondary: 'bg-ui-secondary',
  success: 'bg-ui-success',
  warning: 'bg-ui-warning',
  danger: 'bg-ui-danger',
  info: 'bg-ui-info',
};

const STROKE_TONE: Record<ProgressTone, string> = {
  primary: 'stroke-ui-primary',
  secondary: 'stroke-ui-secondary',
  success: 'stroke-ui-success',
  warning: 'stroke-ui-warning',
  danger: 'stroke-ui-danger',
  info: 'stroke-ui-info',
};

const LINEAR_HEIGHT: Record<ProgressSize, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-3.5',
};

const CIRCULAR_DIM: Record<ProgressSize, { px: number; stroke: number; text: string }> = {
  sm: { px: 44, stroke: 4, text: 'text-[10px]' },
  md: { px: 64, stroke: 6, text: 'text-xs' },
  lg: { px: 88, stroke: 7, text: 'text-sm' },
};

export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      value = 0,
      max = 100,
      variant = 'linear',
      tone = 'primary',
      size = 'md',
      label,
      showValue = false,
      indeterminate = false,
      className,
      ...props
    },
    ref,
  ) => {
    const safeMax = max <= 0 ? 100 : max;
    const percent = Math.round((clamp(value, 0, safeMax) / safeMax) * 100);

    if (variant === 'circular') {
      const dim = CIRCULAR_DIM[size];
      const radius = (dim.px - dim.stroke) / 2;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (percent / 100) * circumference;

      return (
        <div
          ref={ref}
          role="progressbar"
          aria-label={label ?? 'Progress'}
          aria-valuemin={0}
          aria-valuemax={safeMax}
          aria-valuenow={indeterminate ? undefined : value}
          className={cn('inline-flex flex-col items-center gap-1.5', className)}
          {...props}
        >
          <div className="relative inline-flex items-center justify-center" style={{ width: dim.px, height: dim.px }}>
            <svg width={dim.px} height={dim.px} className={cn('-rotate-90', indeterminate && 'animate-spin')}>
              <circle
                cx={dim.px / 2}
                cy={dim.px / 2}
                r={radius}
                fill="none"
                strokeWidth={dim.stroke}
                className="stroke-ui-line"
              />
              <circle
                cx={dim.px / 2}
                cy={dim.px / 2}
                r={radius}
                fill="none"
                strokeWidth={dim.stroke}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={indeterminate ? circumference * 0.72 : offset}
                className={cn('transition-all duration-300', STROKE_TONE[tone])}
              />
            </svg>
            {showValue && !indeterminate && (
              <span className={cn('absolute font-semibold tabular-nums text-ui-text', dim.text)}>
                {percent}%
              </span>
            )}
          </div>
          {label && <span className="text-xs font-medium text-ui-muted">{label}</span>}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={indeterminate ? undefined : value}
        className={cn('flex w-full flex-col gap-1.5', className)}
        {...props}
      >
        {(label || showValue) && (
          <div className="flex items-center justify-between gap-2 text-xs">
            {label ? <span className="font-medium text-ui-text">{label}</span> : <span />}
            {showValue && !indeterminate && (
              <span className="font-semibold tabular-nums text-ui-muted">{percent}%</span>
            )}
          </div>
        )}

        <div
          className={cn(
            'w-full overflow-hidden rounded-full bg-ui-line/80',
            LINEAR_HEIGHT[size],
          )}
        >
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              BAR_TONE[tone],
              indeterminate && 'w-2/5 animate-pulse',
            )}
            style={indeterminate ? undefined : { width: `${percent}%` }}
          />
        </div>
      </div>
    );
  },
);

ProgressBar.displayName = 'ProgressBar';
