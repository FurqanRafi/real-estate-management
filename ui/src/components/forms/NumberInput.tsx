'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Input, type InputProps } from './Input';
import { cn } from '../../utils/cn';

export interface NumberInputProps
  extends Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'> {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  steppers?: boolean;
  /** Group digits when the field is not being edited. */
  grouped?: boolean;
  locale?: string;
}

export function NumberInput({
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  step = 1,
  steppers = true,
  grouped,
  locale = 'en-US',
  rightIcon,
  className,
  onBlur,
  disabled,
  readOnly,
  label,
  ...rest
}: NumberInputProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value === undefined ? internal : value;
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const commit = (n: number | null) => {
    const next = n === null ? null : clamp(n);
    if (value === undefined) setInternal(next);
    if (current !== next) onChange?.(next);
  };
  const stepButton = (direction: 1 | -1) => {
    const increment = direction === 1;
    const Icon = increment ? Plus : Minus;
    return (
      <button
        type="button"
        aria-label={(increment ? 'Increase ' : 'Decrease ') + (label ?? 'value')}
        disabled={
          disabled ||
          readOnly ||
          (current !== null &&
            (increment ? current >= (max ?? Infinity) : current <= (min ?? -Infinity)))
        }
        className="ui-step"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          const next = clamp(Number(((current ?? 0) + direction * step).toFixed(10)));
          if (draft !== null) setDraft(String(next));
          commit(next);
        }}
      >
        <Icon size={14} />
      </button>
    );
  };
  const display =
    current === null
      ? ''
      : grouped
        ? current.toLocaleString(locale, { maximumFractionDigits: 12 })
        : String(current);

  return (
    <Input
      {...rest}
      label={label}
      disabled={disabled}
      readOnly={readOnly}
      floatingLabel={rest.floatingLabel ?? false}
      inputMode="decimal"
      value={draft ?? display}
      onChange={(e) => {
        const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
        const group = parts.find((p) => p.type === 'group')?.value ?? ',';
        const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
        const raw = e.target.value.replaceAll(group, '').replace(decimal, '.');
        if (!/^-?\d*\.?\d*$/.test(raw)) return;
        setDraft(raw.replace('.', decimal));
        if (raw === '') commit(null);
        else if (Number.isFinite(Number(raw))) commit(Number(raw));
      }}
      onBlur={(e) => {
        setDraft(null);
        onBlur?.(e);
      }}
      className={cn('tabular-nums', steppers && 'pr-20', className)}
      rightIcon={
        steppers ? (
          <>
            {stepButton(-1)}
            {stepButton(1)}
          </>
        ) : (
          rightIcon
        )
      }
    />
  );
}

export interface CurrencyInputProps extends NumberInputProps {
  currency?: string;
}

export function CurrencyInput({ currency = 'PKR', ...props }: CurrencyInputProps) {
  return (
    <NumberInput
      label="Amount"
      min={0}
      grouped
      steppers={false}
      {...props}
      leftIcon={<span className="text-xs font-semibold">{currency}</span>}
      className={cn('pl-15', props.className)}
    />
  );
}

export type PercentageInputProps = NumberInputProps;

export function PercentageInput(props: PercentageInputProps) {
  return <NumberInput label="Percentage" min={0} max={100} steppers={false} rightIcon="%" {...props} />;
}

export interface AreaInputProps extends NumberInputProps {
  units?: readonly string[];
  unit?: string;
  onUnitChange?: (unit: string) => void;
}

export function AreaInput({
  units = ['Marla', 'Kanal', 'Sq ft', 'Sq m'],
  unit,
  onUnitChange,
  ...props
}: AreaInputProps) {
  const [local, setLocal] = useState(units[0]);
  return (
    <NumberInput
      label="Area"
      min={0}
      steppers={false}
      {...props}
      className={cn('pr-25', props.className)}
      rightIcon={
        <select
          aria-label={(props.label ?? 'Area') + ' unit'}
          className="ui-select"
          disabled={props.disabled || props.readOnly}
          value={unit ?? local}
          onChange={(e) => {
            setLocal(e.target.value);
            onUnitChange?.(e.target.value);
          }}
        >
          {units.map((u) => (
            <option key={u}>{u}</option>
          ))}
        </select>
      }
    />
  );
}
