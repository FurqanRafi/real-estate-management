'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface StatTrend {
  value: string;
  direction: 'up' | 'down' | 'neutral';
  label?: string;
}

export interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  value: ReactNode;
  subtitle?: string;
  icon?: ReactNode;
  trend?: StatTrend;
  /** Optional numeric array to render a subtle mini sparkline */
  sparkline?: readonly number[];
  /** "gradient" uses your primary navy gradient (--ui-primary-gradient) */
  tone?: 'default' | 'gradient';
  footer?: ReactNode;
}

function MiniSparkline({ data, inverted }: { data: readonly number[]; inverted: boolean }) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 96;
  const height = 28;
  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="shrink-0 overflow-visible" aria-hidden="true">
      <polyline
        fill="none"
        stroke={inverted ? 'var(--ui-secondary-hover)' : 'var(--ui-secondary)'}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  (
    {
      title,
      value,
      subtitle,
      icon,
      trend,
      sparkline,
      tone = 'default',
      footer,
      className,
      ...props
    },
    ref,
  ) => {
    const isGradient = tone === 'gradient';

    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
          isGradient
            ? 'bg-ui-primary-gradient border-transparent text-ui-primary-foreground shadow-sm'
            : 'border-ui-line bg-ui-card text-ui-text ui-raised',
          className,
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p
              className={cn(
                'text-xs font-semibold uppercase tracking-wider',
                isGradient ? 'text-ui-primary-foreground/75' : 'text-ui-muted',
              )}
            >
              {title}
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">{value}</p>
            {subtitle && (
              <p
                className={cn(
                  'mt-0.5 text-xs',
                  isGradient ? 'text-ui-primary-foreground/75' : 'text-ui-muted',
                )}
              >
                {subtitle}
              </p>
            )}
          </div>

          {icon && (
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                isGradient
                  ? 'bg-white/12 text-ui-secondary-hover'
                  : 'bg-ui-primary/8 text-ui-primary',
              )}
            >
              {icon}
            </div>
          )}
        </div>

        {(trend || (sparkline && sparkline.length > 1)) && (
          <div className="mt-4 flex items-end justify-between gap-3">
            {trend ? (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span
                  className={cn(
                    'inline-flex items-center rounded-full px-2 py-0.5 font-semibold tabular-nums',
                    trend.direction === 'up' &&
                      (isGradient
                        ? 'bg-white/15 text-emerald-200'
                        : 'bg-ui-success-bg text-ui-success-text'),
                    trend.direction === 'down' &&
                      (isGradient
                        ? 'bg-white/15 text-rose-200'
                        : 'bg-ui-danger-bg text-ui-danger-text'),
                    trend.direction === 'neutral' &&
                      (isGradient
                        ? 'bg-white/15 text-ui-primary-foreground'
                        : 'bg-ui-bg text-ui-muted'),
                  )}
                >
                  {trend.direction === 'up' ? '▲' : trend.direction === 'down' ? '▼' : '•'}{' '}
                  {trend.value}
                </span>
                {trend.label && (
                  <span className={isGradient ? 'text-ui-primary-foreground/70' : 'text-ui-muted'}>
                    {trend.label}
                  </span>
                )}
              </div>
            ) : (
              <span />
            )}
            {sparkline && <MiniSparkline data={sparkline} inverted={isGradient} />}
          </div>
        )}

        {footer && (
          <div
            className={cn(
              'mt-4 border-t pt-3 text-xs',
              isGradient ? 'border-white/15 text-ui-primary-foreground/80' : 'border-ui-line text-ui-muted',
            )}
          >
            {footer}
          </div>
        )}
      </div>
    );
  },
);

StatCard.displayName = 'StatCard';
