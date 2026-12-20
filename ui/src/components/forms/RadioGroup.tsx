'use client';

import {
  forwardRef,
  useId,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';

export interface RadioOption<TValue extends string = string> {
  value: TValue;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps<TValue extends string = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  name?: string;
  label?: string;
  options: readonly RadioOption<TValue>[];
  value?: TValue;
  defaultValue?: TValue;
  onChange?: (value: TValue) => void;
  orientation?: 'vertical' | 'horizontal';
  error?: string;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
}

function RadioGroupInner<TValue extends string = string>(
  {
    name,
    label,
    options,
    value: controlledValue,
    defaultValue,
    onChange,
    orientation = 'vertical',
    error,
    helperText,
    disabled = false,
    required = false,
    className,
    ...props
  }: RadioGroupProps<TValue>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const generatedId = useId();
  const groupName = name ?? generatedId;
  const labelId = `${generatedId}-label`;
  const errorId = `${generatedId}-error`;

  const [internalValue, setInternalValue] = useState<TValue | undefined>(defaultValue);
  const currentValue = controlledValue !== undefined ? controlledValue : internalValue;

  const handleSelect = (val: TValue) => {
    if (controlledValue === undefined) {
      setInternalValue(val);
    }
    onChange?.(val);
  };

  return (
    <div
      ref={ref}
      role="radiogroup"
      aria-labelledby={label ? labelId : undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      aria-required={required || undefined}
      className={cn('flex flex-col gap-2', className)}
      {...props}
    >
      {label && (
        <span id={labelId} className="text-sm font-medium text-ui-text">
          {label}
          {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
        </span>
      )}

      <div
        className={cn(
          'flex gap-3',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
        )}
      >
        {options.map((option) => {
          const isChecked = currentValue === option.value;
          const isDisabled = disabled || option.disabled;
          const optionId = `${generatedId}-${option.value}`;

          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                'inline-flex items-start gap-2.5 select-none',
                isDisabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer',
              )}
            >
              <span className="relative mt-0.5 inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center">
                <input
                  id={optionId}
                  type="radio"
                  name={groupName}
                  value={option.value}
                  checked={isChecked}
                  disabled={isDisabled}
                  onChange={() => handleSelect(option.value)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    'flex h-4.5 w-4.5 items-center justify-center rounded-full border transition-all duration-150',
                    'peer-focus-visible:ring-2 peer-focus-visible:ring-ui-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ui-bg',
                    isChecked
                      ? 'border-ui-primary bg-ui-card'
                      : error
                        ? 'border-ui-danger bg-ui-card'
                        : 'border-ui-line bg-ui-card peer-hover:border-ui-primary/60',
                  )}
                >
                  <span
                    className={cn(
                      'h-2.5 w-2.5 rounded-full bg-ui-primary transition-transform duration-150',
                      isChecked ? 'scale-100' : 'scale-0',
                    )}
                  />
                </span>
              </span>

              <span className="flex flex-col">
                <span className="text-sm font-medium leading-snug text-ui-text">
                  {option.label}
                </span>
                {option.description && (
                  <span className="text-xs text-ui-muted">{option.description}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-ui-danger">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-ui-muted">{helperText}</p>
      ) : null}
    </div>
  );
}

export const RadioGroup = forwardRef(RadioGroupInner) as <TValue extends string = string>(
  props: RadioGroupProps<TValue> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => ReactNode;
