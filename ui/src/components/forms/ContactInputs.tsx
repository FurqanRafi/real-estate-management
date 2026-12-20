'use client';

import { useId, useState } from 'react';
import { Input, type InputProps } from './Input';
import { cn } from '../../utils/cn';

export interface PhoneInputProps extends Omit<InputProps, 'type'> {
  codes?: readonly string[];
  countryCode?: string;
  onCountryCodeChange?: (prefix: string) => void;
}

export function PhoneInput({
  codes = ['+92', '+971', '+966', '+44', '+1', '+91'],
  countryCode,
  onCountryCodeChange,
  ...props
}: PhoneInputProps) {
  const [prefix, setPrefix] = useState(codes[0]);
  return (
    <Input
      label="Phone"
      autoComplete="tel-national"
      floatingLabel={false}
      {...props}
      type="tel"
      className={cn('pl-23', props.className)}
      leftIcon={
        <select
          className="ui-select pointer-events-auto"
          aria-label="Country code"
          disabled={props.disabled || props.readOnly}
          value={countryCode ?? prefix}
          onChange={(e) => {
            setPrefix(e.target.value);
            onCountryCodeChange?.(e.target.value);
          }}
        >
          {codes.map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
      }
    />
  );
}

export interface PasswordInputProps extends Omit<InputProps, 'type'> {
  showStrength?: boolean;
}

export function PasswordInput({
  showStrength = true,
  minLength = 8,
  value,
  defaultValue,
  onChange,
  ...props
}: PasswordInputProps) {
  const [local, setLocal] = useState(String(defaultValue ?? ''));
  const password = String(value ?? local);
  const score =
    Number(password.length >= minLength) +
    Number(password.length >= 12) +
    Number(/[A-Z]/.test(password) && /[a-z]/.test(password)) +
    Number(/\d/.test(password) && /[^\w]/.test(password));
  const rank = password.length < minLength ? 1 : Math.max(1, score);
  return (
    <div className="min-w-0">
      <Input
        label="Password"
        floatingLabel={false}
        autoComplete="new-password"
        {...props}
        type="password"
        minLength={minLength}
        value={value}
        defaultValue={defaultValue}
        onChange={(e) => {
          setLocal(e.target.value);
          onChange?.(e);
        }}
      />
      {showStrength && password && (
        <div role="status" className="mt-2 flex items-center gap-1 text-xs text-ui-muted">
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={cn(
                'h-1 flex-1 rounded-full',
                i > rank
                  ? 'bg-ui-line'
                  : rank === 1
                    ? 'bg-ui-danger'
                    : rank === 2
                      ? 'bg-ui-warning'
                      : 'bg-ui-success',
              )}
            />
          ))}
          <span className="ml-1">
            {password.length < minLength
              ? 'Minimum ' + minLength + ' characters'
              : ['', 'Weak', 'Fair', 'Good', 'Strong'][rank]}
          </span>
        </div>
      )}
    </div>
  );
}

export interface OTPInputProps {
  label?: string;
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  name?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export function OTPInput({
  label = 'Verification code',
  length = 6,
  value,
  defaultValue = '',
  onChange,
  onComplete,
  name,
  disabled,
  error,
  className,
}: OTPInputProps) {
  const [internal, setInternal] = useState(defaultValue);
  const [caret, setCaret] = useState(0);
  const code = (value ?? internal).replace(/\D/g, '').slice(0, length);
  const id = useId();
  return (
    <div className={cn('grid gap-1.5 text-sm', className)}>
      <label className="font-medium" htmlFor={id}>
        {label}
      </label>
      <div className="group relative flex max-w-sm gap-2">
        <input
          id={id}
          name={name}
          className="absolute inset-0 z-10 size-full cursor-text opacity-0"
          disabled={disabled}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-invalid={!!error}
          value={code}
          onFocus={(e) => e.currentTarget.setSelectionRange(code.length, code.length)}
          onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, '').slice(0, length);
            setCaret(next.length);
            setInternal(next);
            onChange?.(next);
            if (next.length === length && code !== next) onComplete?.(next);
          }}
        />
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={cn(
              'ui-well grid h-11 min-w-0 flex-1 place-items-center rounded-xl text-lg font-semibold',
              i === Math.min(caret, length - 1) &&
                'group-focus-within:ring-2 group-focus-within:ring-ui-ring',
            )}
          >
            {code[i] ?? <span className="size-1 rounded-full bg-ui-muted/40" />}
          </span>
        ))}
      </div>
      {error && (
        <small role="alert" className="text-ui-danger">
          {error}
        </small>
      )}
    </div>
  );
}

export type TimePickerProps = Omit<InputProps, 'type'>;

export function TimePicker(props: TimePickerProps) {
  return <Input label="Time" floatingLabel={false} {...props} type="time" />;
}
