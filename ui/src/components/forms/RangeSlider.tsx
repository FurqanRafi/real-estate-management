'use client';

import { useState } from 'react';
import { cn } from '../../utils/cn';

type Bounds = readonly [number, number];

export interface RangeSliderProps {
  label?: string;
  value?: Bounds;
  defaultValue?: Bounds;
  onChange?: (range: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  formatValue?: (n: number) => string;
  disabled?: boolean;
  className?: string;
}

export function RangeSlider({
  label = 'Range',
  value,
  defaultValue,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  formatValue = String,
  disabled,
  className,
}: RangeSliderProps) {
  const [local, setLocal] = useState<Bounds>(defaultValue ?? [min, max]);
  const bounds = value ?? local;
  const low = Math.max(min, Math.min(max, bounds[0]));
  const high = Math.max(low, Math.min(max, bounds[1]));
  const percent = (n: number) => (100 * (n - min)) / (max - min || 1) + '%';
  function change(first: boolean, n: number) {
    const next: [number, number] = first ? [Math.min(n, high), high] : [low, Math.max(n, low)];
    if (value === undefined) setLocal(next);
    onChange?.(next);
  }
  return (
    <fieldset className={cn('min-w-0 text-sm', className)} disabled={disabled}>
      <legend className="sr-only">{label}</legend>
      <div className="flex flex-wrap items-baseline justify-between gap-2 font-medium">
        {label}
        <output className="text-xs text-ui-secondary tabular-nums">
          {formatValue(low)} – {formatValue(high)}
        </output>
      </div>
      <div className="ui-range">
        <div className="ui-range-rail">
          <div style={{ left: percent(low), right: 'calc(100% - ' + percent(high) + ')' }} />
        </div>
        {[low, high].map((n, i) => (
          <input
            key={i}
            type="range"
            min={min}
            max={max}
            step={step}
            value={n}
            style={{ zIndex: i === 0 && high === max ? 2 : 1 }}
            aria-label={label + (i ? ' maximum' : ' minimum')}
            aria-valuetext={formatValue(n)}
            aria-valuemin={i ? low : min}
            aria-valuemax={i ? max : high}
            onChange={(e) => change(i === 0, e.target.valueAsNumber)}
          />
        ))}
      </div>
      <div className="flex justify-between text-xs text-ui-muted">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>
    </fieldset>
  );
}
