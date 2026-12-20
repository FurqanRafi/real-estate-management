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
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '../../utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  autoResize?: boolean;
  /** Animates the label from inside the field to slightly above the top border on focus/value */
  floatingLabel?: boolean;
  /** Display live character counter; automatically enabled if maxLength is provided unless set to false */
  showCount?: boolean;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      id,
      label,
      error,
      helperText,
      autoResize = false,
      floatingLabel = true,
      showCount,
      maxLength,
      value,
      defaultValue,
      placeholder,
      onFocus,
      onBlur,
      onChange,
      required,
      disabled,
      rows = 3,
      className,
      containerClassName,
      ...props
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const errorId = `${textareaId}-error`;
    const helperId = `${textareaId}-helper`;

    const internalRef = useRef<HTMLTextAreaElement | null>(null);
    const [isFocused, setIsFocused] = useState(false);
    const [uncontrolledLength, setUncontrolledLength] = useState(
      () => String(defaultValue ?? '').length,
    );

    const charCount = value !== undefined ? String(value).length : uncontrolledLength;
    const shouldShowCount = showCount ?? maxLength !== undefined;
    const useFloating = Boolean(label) && floatingLabel;
    const isFloating = isFocused || charCount > 0;

    const adjustHeight = useCallback(() => {
      if (!autoResize || !internalRef.current) return;
      const el = internalRef.current;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }, [autoResize]);

    useEffect(() => {
      adjustHeight();
      if (value === undefined && internalRef.current) {
        setUncontrolledLength(internalRef.current.value.length);
      }
    }, [value, defaultValue, adjustHeight]);

    const setRefs = useCallback(
      (node: HTMLTextAreaElement | null) => {
        internalRef.current = node;
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    const handleFocus = (event: FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(true);
      onFocus?.(event);
    };

    const handleBlur = (event: FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(false);
      if (value === undefined) {
        setUncontrolledLength(event.target.value.length);
      }
      onBlur?.(event);
    };

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
      if (value === undefined) {
        setUncontrolledLength(event.target.value.length);
      }
      adjustHeight();
      onChange?.(event);
    };

    return (
      <div className={cn('flex w-full flex-col gap-1.5', useFloating && 'pt-1', containerClassName)}>
        {label && !useFloating && (
          <label htmlFor={textareaId} className="text-sm font-medium text-ui-text">
            {label}
            {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative">
          <textarea
            ref={setRefs}
            id={textareaId}
            rows={rows}
            value={value}
            defaultValue={defaultValue}
            placeholder={useFloating && !isFocused ? '' : placeholder}
            maxLength={maxLength}
            required={required}
            disabled={disabled}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={cn(
              'peer w-full rounded-xl border bg-ui-card px-3.5 py-3 text-sm text-ui-text ui-well transition-all duration-200',
              'placeholder:text-ui-muted/65',
              'focus:outline-none focus:ring-4',
              'disabled:cursor-not-allowed disabled:bg-ui-bg disabled:opacity-65',
              autoResize && 'resize-none overflow-hidden',
              error
                ? 'border-ui-danger focus:border-ui-danger focus:ring-ui-danger/15'
                : 'border-ui-line hover:border-ui-primary/45 focus:border-ui-primary focus:ring-ui-primary/12',
              className,
            )}
            {...props}
          />

          {useFloating && label && (
            <label
              htmlFor={textareaId}
              className={cn(
                'pointer-events-none absolute z-10 origin-left select-none transition-all duration-200 ease-out',
                isFloating
                  ? '-top-2.5 left-3 rounded-sm bg-ui-card px-1.5 text-[11px] font-semibold leading-none tracking-wide'
                  : 'top-3.5 left-3.5 bg-transparent px-0 text-sm font-normal',
                error
                  ? 'text-ui-danger'
                  : isFocused
                    ? 'text-ui-primary'
                    : 'text-ui-muted',
                disabled && 'opacity-65',
              )}
            >
              {label}
              {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
            </label>
          )}
        </div>

        {(error || helperText || shouldShowCount) && (
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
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
            {shouldShowCount && (
              <span
                className={cn(
                  'shrink-0 text-xs tabular-nums',
                  maxLength !== undefined && charCount >= maxLength
                    ? 'font-medium text-ui-danger'
                    : 'text-ui-muted',
                )}
              >
                {maxLength !== undefined ? `${charCount}/${maxLength}` : charCount}
              </span>
            )}
          </div>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
