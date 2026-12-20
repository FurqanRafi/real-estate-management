'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';

export interface ColorPickerProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  swatches?: readonly string[];
  disabled?: boolean;
  className?: string;
}

export function ColorPicker({
  label = 'Color',
  value,
  defaultValue = '#5079fa',
  onChange,
  swatches = ['#5079fa', '#8768ef', '#d66da4', '#f1984d', '#1ba782'],
  disabled,
  className,
}: ColorPickerProps) {
  const [local, setLocal] = useState(defaultValue);
  const color = value ?? local;
  function pick(next: string) {
    setLocal(next);
    onChange?.(next);
  }
  return (
    <fieldset disabled={disabled} className={className}>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex min-h-11 flex-wrap items-center gap-2">
        {swatches.map((hex) => (
          <button
            type="button"
            key={hex}
            aria-label={hex}
            aria-pressed={color === hex}
            style={{ backgroundColor: hex }}
            onClick={() => pick(hex)}
            className="grid size-6 place-items-center rounded-full shadow-sm"
          >
            {color === hex && <Check size={14} strokeWidth={3} color="white" />}
          </button>
        ))}
        <label className="ui-well flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs uppercase">
          <input
            aria-label={label + ' custom'}
            type="color"
            value={color}
            className="size-6 cursor-pointer"
            onChange={(e) => pick(e.target.value)}
          />
          {color}
        </label>
      </div>
    </fieldset>
  );
}
