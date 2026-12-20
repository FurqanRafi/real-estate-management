'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';
import { Spinner } from '../feedback/Spinner';
import { EyeIcon, EyeOffIcon } from '../icons/Icons';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
  /** Animates the label from inside the field to slightly above the top border on focus/value */
  floatingLabel?: boolean;
  /** Shows a password visibility toggle when type="password" (defaults to true for password inputs) */
  showPasswordToggle?: boolean;
  containerClassName?: string;
}

const ALWAYS_FLOATED_TYPES = new Set(['date', 'time', 'datetime-local', 'month', 'week', 'file']);

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      type = 'text',
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      disabled,
      loading = false,
      floatingLabel = true,
      showPasswordToggle,
      required,
      value,
      defaultValue,
      placeholder,
      onFocus,
      onBlur,
      onChange,
      className,
      containerClassName,
      ...props
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const helperId = `${inputId}-helper`;
    const errorId = `${inputId}-error`;

    const internalRef = useRef<HTMLInputElement | null>(null);
    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        internalRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    const isPassword = type === 'password';
    const hasPasswordToggle = showPasswordToggle ?? isPassword;
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [uncontrolledFilled, setUncontrolledFilled] = useState(
      () => defaultValue !== undefined && defaultValue !== null && String(defaultValue).length > 0,
    );

    useEffect(() => {
      if (value === undefined && internalRef.current) {
        setUncontrolledFilled(internalRef.current.value.length > 0);
      }
    }, [value, defaultValue]);

    const hasValue =
      value !== undefined
        ? value !== null && String(value).length > 0
        : uncontrolledFilled;

    const useFloating = Boolean(label) && floatingLabel;
    const isFloating =
      isFocused || hasValue || ALWAYS_FLOATED_TYPES.has(type);

    const resolvedType = isPassword && passwordVisible ? 'text' : type;
    const hasRightAdornment = loading || hasPasswordToggle || Boolean(rightIcon);

    const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(event);
    };

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      if (value === undefined) {
        setUncontrolledFilled(event.target.value.length > 0);
      }
      onBlur?.(event);
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (value === undefined) {
        setUncontrolledFilled(event.target.value.length > 0);
      }
      onChange?.(event);
    };

    return (
      <div className={cn('flex w-full flex-col gap-1.5', useFloating && 'pt-1', containerClassName)}>
        {label && !useFloating && (
          <label htmlFor={inputId} className="text-sm font-medium text-ui-text">
            {label}
            {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span
              className={cn(
                'pointer-events-none absolute left-3.5 z-10 inline-flex items-center transition-colors duration-200',
                error ? 'text-ui-danger' : isFocused ? 'text-ui-primary' : 'text-ui-muted',
              )}
            >
              {leftIcon}
            </span>
          )}

          <input
            ref={setRefs}
            id={inputId}
            type={resolvedType}
            value={value}
            defaultValue={defaultValue}
            placeholder={useFloating && !isFocused ? '' : placeholder}
            disabled={disabled || loading}
            required={required}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={cn(
              'peer h-11 w-full rounded-xl border bg-ui-card px-3.5 text-sm text-ui-text ui-well transition-all duration-200',
              'placeholder:text-ui-muted/65 placeholder:transition-opacity',
              'focus:outline-none focus:ring-4',
              'disabled:cursor-not-allowed disabled:bg-ui-bg disabled:opacity-65',
              error
                ? 'border-ui-danger focus:border-ui-danger focus:ring-ui-danger/15'
                : 'border-ui-line hover:border-ui-primary/45 focus:border-ui-primary focus:ring-ui-primary/12',
              leftIcon && 'pl-10',
              hasRightAdornment && 'pr-10',
              className,
            )}
            {...props}
          />

          {useFloating && label && (
            <label
              htmlFor={inputId}
              className={cn(
                'pointer-events-none absolute z-10 origin-left select-none transition-all duration-200 ease-out',
                isFloating
                  ? '-top-2.5 left-3 translate-y-0 rounded-sm bg-ui-card px-1.5 text-[11px] font-semibold leading-none tracking-wide'
                  : cn(
                      'top-1/2 -translate-y-1/2 bg-transparent px-0 text-sm font-normal',
                      leftIcon ? 'left-10' : 'left-3.5',
                    ),
                error
                  ? 'text-ui-danger'
                  : isFocused
                    ? 'text-ui-primary'
                    : 'text-ui-muted',
                (disabled || loading) && 'opacity-65',
              )}
            >
              {label}
              {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
            </label>
          )}

          {hasRightAdornment && (
            <span className="absolute right-3 z-10 inline-flex items-center gap-1 text-ui-muted">
              {loading ? (
                <Spinner size="xs" tone="primary" />
              ) : hasPasswordToggle ? (
                <button
                  type="button"
                  onClick={() => setPasswordVisible((v) => !v)}
                  disabled={disabled}
                  aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                  className="rounded-md p-1 text-ui-muted transition-colors hover:bg-ui-surface-subtle hover:text-ui-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring cursor-pointer"
                >
                  {passwordVisible ? (
                    <EyeOffIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              ) : (
                rightIcon
              )}
            </span>
          )}
        </div>

        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-ui-danger">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-ui-muted">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
