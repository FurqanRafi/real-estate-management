'use client';

import { useId, useState } from 'react';
import { cn } from '../../utils/cn';
import { formatNumber } from '../../utils/formatters';

export type ChartType = 'bar' | 'line' | 'area' | 'donut';

export interface ChartDataPoint {
  label: string;
  value: number;
  secondaryValue?: number;
  color?: string;
}

export interface ChartProps {
  type: ChartType;
  data: readonly ChartDataPoint[];
  title?: string;
  subtitle?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  height?: number;
  formatValue?: (val: number) => string;
  showLegend?: boolean;
  className?: string;
}

const DEFAULT_SERIES_COLORS = [
  'var(--ui-secondary)',
  'var(--ui-chart-alt)',
  'var(--ui-info)',
  'var(--ui-success)',
  'var(--ui-warning)',
  'var(--ui-danger)',
] as const;

export function Chart({
  type,
  data,
  title,
  subtitle,
  primaryLabel = 'Primary',
  secondaryLabel = 'Secondary',
  height = 240,
  formatValue = formatNumber,
  showLegend = true,
  className,
}: ChartProps) {
  const fillId = useId();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-xl border border-ui-line bg-ui-card p-6 text-sm text-ui-muted',
          className,
        )}
        style={{ minHeight: height }}
      >
        No chart data available
      </div>
    );
  }

  const hasSecondary = data.some((d) => d.secondaryValue !== undefined);

  if (type === 'donut') {
    const total = data.reduce((sum, d) => sum + Math.max(0, d.value), 0) || 1;
    const size = Math.min(height, 220);
    const stroke = 26;
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const segments = data.reduce<
      Array<{
        point: ChartDataPoint;
        color: string;
        dash: number;
        offset: number;
        pct: number;
      }>
    >((acc, point, idx) => {
      const prevDashSum = acc.reduce((s, seg) => s + seg.dash, 0);
      const frac = Math.max(0, point.value) / total;
      const dash = frac * circumference;
      acc.push({
        point,
        color: point.color ?? DEFAULT_SERIES_COLORS[idx % DEFAULT_SERIES_COLORS.length],
        dash,
        offset: -prevDashSum,
        pct: Math.round(frac * 100),
      });
      return acc;
    }, []);

    const hovered = hoveredIdx !== null ? segments[hoveredIdx] : null;

    return (
      <div className={cn('ui-raised min-w-0 rounded-2xl p-5', className)}>
        {(title || subtitle) && (
          <div className="mb-4">
            {title && <h3 className="text-sm font-semibold text-ui-text">{title}</h3>}
            {subtitle && <p className="text-xs text-ui-muted">{subtitle}</p>}
          </div>
        )}

        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
          <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                strokeWidth={stroke}
                className="stroke-ui-line/50"
              />
              {segments.map((seg, idx) => (
                <circle
                  key={seg.point.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={hoveredIdx === idx ? stroke + 4 : stroke}
                  strokeDasharray={`${seg.dash} ${circumference - seg.dash}`}
                  strokeDashoffset={seg.offset}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer transition-all duration-150"
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-lg font-bold tabular-nums text-ui-text">
                {hovered ? formatValue(hovered.point.value) : formatValue(total)}
              </span>
              <span className="max-w-24 truncate text-[11px] text-ui-muted">
                {hovered ? `${hovered.point.label} (${hovered.pct}%)` : 'Total'}
              </span>
            </div>
          </div>

          {showLegend && (
            <ul className="flex w-full max-w-xs flex-col gap-2 text-xs">
              {segments.map((seg, idx) => (
                <li
                  key={seg.point.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-lg px-2 py-1 transition-colors cursor-pointer',
                    hoveredIdx === idx && 'bg-ui-surface-subtle',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: seg.color }} />
                    <span className="truncate font-medium text-ui-text">{seg.point.label}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-ui-muted">
                    {formatValue(seg.point.value)} ({seg.pct}%)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  // Bar / Line / Area charts
  const viewWidth = 600;
  const viewHeight = height;
  const padLeft = 44;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 30;
  const plotW = viewWidth - padLeft - padRight;
  const plotH = viewHeight - padTop - padBottom;

  const allValues = data.flatMap((d) =>
    d.secondaryValue !== undefined ? [d.value, d.secondaryValue] : [d.value],
  );
  const maxVal = Math.max(...allValues, 1) * 1.1;
  const gridSteps = 4;

  const yFor = (val: number) => padTop + plotH - (Math.max(0, val) / maxVal) * plotH;
  const xFor = (idx: number) =>
    data.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (data.length - 1)) * plotW;

  const primaryPoints = data.map((d, idx) => `${xFor(idx).toFixed(1)},${yFor(d.value).toFixed(1)}`).join(' ');
  const areaPath =
    data.length > 1
      ? `M ${xFor(0).toFixed(1)},${(padTop + plotH).toFixed(1)} L ${primaryPoints} L ${xFor(data.length - 1).toFixed(1)},${(padTop + plotH).toFixed(1)} Z`
      : '';

  const secondaryPoints = hasSecondary
    ? data
        .map((d, idx) => `${xFor(idx).toFixed(1)},${yFor(d.secondaryValue ?? 0).toFixed(1)}`)
        .join(' ')
    : '';

  const hoveredPoint = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className={cn('ui-raised min-w-0 rounded-2xl p-5', className)}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          {title && <h3 className="text-sm font-semibold text-ui-text">{title}</h3>}
          {subtitle && <p className="text-xs text-ui-muted">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3 text-xs">
          {hoveredPoint ? (
            <span className="rounded-lg bg-ui-primary/10 px-2.5 py-1 font-medium text-ui-primary tabular-nums">
              {hoveredPoint.label}: <strong>{formatValue(hoveredPoint.value)}</strong>
              {hoveredPoint.secondaryValue !== undefined && (
                <> / <strong>{formatValue(hoveredPoint.secondaryValue)}</strong></>
              )}
            </span>
          ) : (
            showLegend && (
              <>
                <span className="inline-flex items-center gap-1.5 text-ui-muted">
                  <span className="h-2.5 w-2.5 rounded-full bg-ui-secondary" />
                  {primaryLabel}
                </span>
                {hasSecondary && (
                  <span className="inline-flex items-center gap-1.5 text-ui-muted">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--ui-chart-alt)]" />
                    {secondaryLabel}
                  </span>
                )}
              </>
            )
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${viewWidth} ${viewHeight}`}
          className="h-auto w-full min-w-[360px]"
          role="img"
          aria-label={title ?? `${type} chart`}
        >
          {/* Horizontal gridlines */}
          {Array.from({ length: gridSteps + 1 }, (_, i) => {
            const val = (maxVal / gridSteps) * i;
            const y = yFor(val);
            return (
              <g key={i}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={viewWidth - padRight}
                  y2={y}
                  stroke="var(--ui-line)"
                  strokeDasharray={i === 0 ? undefined : '3 3'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize={10}
                  fill="var(--ui-muted)"
                >
                  {formatValue(Math.round(val))}
                </text>
              </g>
            );
          })}

          {type === 'bar' ? (
            data.map((d, idx) => {
              const slotW = plotW / data.length;
              const barGroupW = Math.min(44, slotW * 0.65);
              const singleW = hasSecondary ? barGroupW / 2 - 2 : barGroupW;
              const startX = padLeft + idx * slotW + (slotW - barGroupW) / 2;
              const y1 = yFor(d.value);
              const h1 = padTop + plotH - y1;
              const y2 = d.secondaryValue !== undefined ? yFor(d.secondaryValue) : padTop + plotH;
              const h2 = padTop + plotH - y2;

              return (
                <g
                  key={d.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={startX}
                    y={y1}
                    width={singleW}
                    height={Math.max(0, h1)}
                    rx={4}
                    fill={d.color ?? 'var(--ui-secondary)'}
                    opacity={hoveredIdx === null || hoveredIdx === idx ? 1 : 0.55}
                  />
                  {hasSecondary && d.secondaryValue !== undefined && (
                    <rect
                      x={startX + singleW + 4}
                      y={y2}
                      width={singleW}
                      height={Math.max(0, h2)}
                      rx={4}
                      fill="var(--ui-chart-alt)"
                      opacity={hoveredIdx === null || hoveredIdx === idx ? 1 : 0.55}
                    />
                  )}
                  <text
                    x={padLeft + idx * slotW + slotW / 2}
                    y={viewHeight - 8}
                    textAnchor="middle"
                    fontSize={10}
                    fill="var(--ui-muted)"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })
          ) : (
            <>
              {type === 'area' && areaPath && (
                <>
                  <defs>
                    <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                      <stop stopColor="var(--ui-secondary)" stopOpacity={0.32} />
                      <stop offset="1" stopColor="var(--ui-secondary)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill={'url(#' + fillId + ')'} />
                </>
              )}
              <polyline
                fill="none"
                stroke="var(--ui-secondary)"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={primaryPoints}
              />
              {hasSecondary && secondaryPoints && (
                <polyline
                  fill="none"
                  stroke="var(--ui-chart-alt)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="5 3"
                  points={secondaryPoints}
                />
              )}
              {data.map((d, idx) => {
                const cx = xFor(idx);
                const cy = yFor(d.value);
                return (
                  <g
                    key={d.label}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={hoveredIdx === idx ? 5.5 : 3.5}
                      fill="var(--ui-card)"
                      stroke="var(--ui-secondary)"
                      strokeWidth={2.25}
                    />
                    {hasSecondary && d.secondaryValue !== undefined && (
                      <circle
                        cx={cx}
                        cy={yFor(d.secondaryValue)}
                        r={hoveredIdx === idx ? 5 : 3}
                        fill="var(--ui-card)"
                        stroke="var(--ui-chart-alt)"
                        strokeWidth={2.25}
                      />
                    )}
                    <text
                      x={cx}
                      y={viewHeight - 8}
                      textAnchor="middle"
                      fontSize={10}
                      fill="var(--ui-muted)"
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
