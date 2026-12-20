'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';
import { CheckIcon, MinusIcon } from '../icons/Icons';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: ReactNode;
  description?: ReactNode;
  error?: string;
  indeterminate?: boolean;
  containerClassName?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      id,
      label,
      description,
      error,
      indeterminate = false,
      checked,
      disabled,
      className,
      containerClassName,
      ...props
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const internalRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
      if (internalRef.current) {
        internalRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        internalRef.current = node;
        if (node) {
          node.indeterminate = indeterminate;
        }
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef, indeterminate],
    );

    return (
      <div className={cn('inline-flex flex-col gap-1', containerClassName)}>
        <label
          htmlFor={inputId}
          className={cn(
            'inline-flex items-start gap-2.5 select-none',
            disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
          )}
        >
          <span className="relative mt-0.5 inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center">
            <input
              ref={setRefs}
              id={inputId}
              type="checkbox"
              checked={checked}
              disabled={disabled}
              aria-checked={indeterminate ? 'mixed' : checked}
              aria-invalid={error ? true : undefined}
              className={cn(
                'peer sr-only',
                className,
              )}
              {...props}
            />
            <span
              className={cn(
                'flex h-4.5 w-4.5 items-center justify-center rounded border transition-all duration-150',
                'peer-focus-visible:ring-2 peer-focus-visible:ring-ui-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ui-bg',
                error ? 'border-ui-danger' : 'border-ui-line bg-ui-card peer-hover:border-ui-primary/60',
                'peer-checked:border-ui-primary peer-checked:bg-ui-primary peer-checked:text-ui-primary-foreground',
                indeterminate && 'border-ui-primary bg-ui-primary text-ui-primary-foreground',
              )}
            >
              {indeterminate ? (
                <MinusIcon className="h-3 w-3" />
              ) : (
                <CheckIcon
                  className={cn(
                    'h-3 w-3 transition-transform duration-150',
                    checked === false ? 'scale-0' : 'scale-0 peer-checked:scale-100',
                  )}
                />
              )}
            </span>
            {!indeterminate && (
              <CheckIcon className="pointer-events-none absolute h-3 w-3 scale-0 text-ui-primary-foreground transition-transform duration-150 peer-checked:scale-100" />
            )}
          </span>

          {(label || description) && (
            <span className="flex flex-col">
              {label && <span className="text-sm font-medium leading-snug text-ui-text">{label}</span>}
              {description && <span className="text-xs text-ui-muted">{description}</span>}
            </span>
          )}
        </label>

        {error && (
          <p role="alert" className="text-xs font-medium text-ui-danger">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Checkbox.displayName = 'Checkbox';
