'use client';

import {
  forwardRef,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';
import { useClickOutside } from '../../hooks/useClickOutside';
import { Spinner } from '../feedback/Spinner';
import { CheckIcon, CloseIcon, SearchIcon } from '../icons/Icons';

export interface AutocompleteOption {
  value: string;
  label: string;
  subtitle?: string;
  group?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface AutocompleteProps {
  options: readonly AutocompleteOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, option?: AutocompleteOption) => void;
  onInputChange?: (inputValue: string) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  helperText?: string;
  floatingLabel?: boolean;
  /** Allow typing values that aren't in the options list */
  allowCustomValue?: boolean;
  clearable?: boolean;
  isLoading?: boolean;
  disabled?: boolean;
  required?: boolean;
  emptyText?: string;
  renderOption?: (option: AutocompleteOption, state: { active: boolean; selected: boolean }) => ReactNode;
  className?: string;
  containerClassName?: string;
  id?: string;
}

function highlightMatch(text: string, query: string): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-ui-secondary/25 px-0.5 text-ui-text">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export const Autocomplete = forwardRef<HTMLInputElement, AutocompleteProps>(
  (
    {
      options,
      value: controlledValue,
      defaultValue = '',
      onChange,
      onInputChange,
      label,
      placeholder = 'Type to search suggestions…',
      error,
      helperText,
      floatingLabel = true,
      allowCustomValue = false,
      clearable = true,
      isLoading = false,
      disabled = false,
      required = false,
      emptyText = 'No matching suggestions',
      renderOption,
      className,
      containerClassName,
      id,
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const listboxId = `${inputId}-suggestions`;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const [internalValue, setInternalValue] = useState(defaultValue);
    const selectedValue = controlledValue !== undefined ? controlledValue : internalValue;

    const matchedOption = useMemo(
      () => options.find((o) => o.value === selectedValue),
      [options, selectedValue],
    );

    const [inputText, setInputText] = useState<string>(() => matchedOption?.label ?? selectedValue);
    const [isOpen, setIsOpen] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);

    const displayInput = isOpen ? inputText : (matchedOption?.label ?? selectedValue);
    const useFloating = Boolean(label) && floatingLabel;
    const isFloating = isFocused || isOpen || Boolean(displayInput);

    const closeMenu = useCallback(() => {
      setIsOpen(false);
      setActiveIndex(-1);
      if (!allowCustomValue) {
        setInputText(matchedOption?.label ?? selectedValue);
      }
    }, [allowCustomValue, matchedOption, selectedValue]);

    useClickOutside(containerRef, closeMenu, isOpen);

    const filtered = useMemo(() => {
      const q = inputText.trim().toLowerCase();
      if (!q) return options;
      return options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(q) ||
          opt.value.toLowerCase().includes(q) ||
          (opt.subtitle && opt.subtitle.toLowerCase().includes(q)),
      );
    }, [options, inputText]);

    const selectOption = (opt: AutocompleteOption) => {
      if (controlledValue === undefined) setInternalValue(opt.value);
      setInputText(opt.label);
      onChange?.(opt.value, opt);
      setIsOpen(false);
      setActiveIndex(-1);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        event.preventDefault();
        setIsOpen(true);
        setActiveIndex(0);
        return;
      }

      if (!isOpen) return;

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setActiveIndex((prev) => (filtered.length === 0 ? -1 : (prev + 1) % filtered.length));
          break;
        case 'ArrowUp':
          event.preventDefault();
          setActiveIndex((prev) =>
            filtered.length === 0 ? -1 : (prev <= 0 ? filtered.length - 1 : prev - 1),
          );
          break;
        case 'Enter':
          if (activeIndex >= 0 && activeIndex < filtered.length) {
            event.preventDefault();
            const opt = filtered[activeIndex];
            if (!opt.disabled) selectOption(opt);
          } else if (allowCustomValue && inputText.trim()) {
            event.preventDefault();
            if (controlledValue === undefined) setInternalValue(inputText.trim());
            onChange?.(inputText.trim());
            setIsOpen(false);
          }
          break;
        case 'Escape':
          event.preventDefault();
          closeMenu();
          break;
      }
    };

    return (
      <div ref={containerRef} className={cn('relative flex w-full flex-col gap-1.5', useFloating && 'pt-1', containerClassName)}>
        {label && !useFloating && (
          <label htmlFor={inputId} className="text-sm font-medium text-ui-text">
            {label}
            {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          <SearchIcon
            className={cn(
              'pointer-events-none absolute left-3.5 z-10 h-4 w-4 transition-colors duration-200',
              error ? 'text-ui-danger' : isFocused || isOpen ? 'text-ui-primary' : 'text-ui-muted',
            )}
          />
          <input
            ref={ref}
            id={inputId}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            disabled={disabled}
            placeholder={useFloating && !(isFocused || isOpen) ? '' : placeholder}
            value={displayInput}
            onFocus={() => {
              setIsFocused(true);
              if (!disabled) {
                setInputText(matchedOption?.label ?? selectedValue);
                setIsOpen(true);
              }
            }}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => {
              const next = e.target.value;
              setInputText(next);
              setIsOpen(true);
              setActiveIndex(0);
              onInputChange?.(next);
              if (allowCustomValue) {
                if (controlledValue === undefined) setInternalValue(next);
                onChange?.(next);
              }
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              'h-11 w-full rounded-xl border bg-ui-card pl-10 pr-9 text-sm text-ui-text ui-well placeholder:text-ui-muted/65 transition-all duration-200',
              'focus:outline-none focus:ring-4',
              'disabled:cursor-not-allowed disabled:bg-ui-bg disabled:opacity-65',
              error
                ? 'border-ui-danger focus:border-ui-danger focus:ring-ui-danger/15'
                : 'border-ui-line hover:border-ui-primary/45 focus:border-ui-primary focus:ring-ui-primary/12',
              className,
            )}
          />

          {useFloating && label && (
            <label
              htmlFor={inputId}
              className={cn(
                'pointer-events-none absolute z-10 origin-left select-none transition-all duration-200 ease-out',
                isFloating
                  ? '-top-2.5 left-3 translate-y-0 rounded-sm bg-ui-card px-1.5 text-[11px] font-semibold leading-none tracking-wide'
                  : 'top-1/2 left-10 -translate-y-1/2 bg-transparent px-0 text-sm font-normal',
                error
                  ? 'text-ui-danger'
                  : isFocused || isOpen
                    ? 'text-ui-primary'
                    : 'text-ui-muted',
                disabled && 'opacity-65',
              )}
            >
              {label}
              {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
            </label>
          )}

          <span className="absolute right-2.5 inline-flex items-center gap-1 text-ui-muted">
            {isLoading && <Spinner size="xs" tone="primary" />}
            {clearable && displayInput && !disabled && (
              <button
                type="button"
                aria-label="Clear input"
                onClick={() => {
                  setInputText('');
                  if (controlledValue === undefined) setInternalValue('');
                  onChange?.('');
                  onInputChange?.('');
                }}
                className="rounded p-0.5 hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </span>
        </div>

        {isOpen && (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute top-full left-0 right-0 z-40 mt-1 max-h-64 overflow-y-auto rounded-xl border border-ui-line bg-ui-card p-1 shadow-lg animate-[ui-scale-in_120ms_ease-out]"
          >
            {isLoading ? (
              <li className="flex items-center justify-center gap-2 py-5 text-sm text-ui-muted">
                <Spinner size="sm" tone="primary" />
                <span>Searching…</span>
              </li>
            ) : filtered.length === 0 ? (
              <li className="px-3 py-5 text-center text-sm text-ui-muted">{emptyText}</li>
            ) : (
              filtered.map((opt, idx) => {
                const selected = opt.value === selectedValue;
                const active = idx === activeIndex;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={opt.disabled || undefined}
                    onMouseEnter={() => !opt.disabled && setActiveIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (!opt.disabled) selectOption(opt);
                    }}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors',
                      opt.disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
                      active && !opt.disabled && 'bg-ui-primary/8',
                      selected && 'bg-ui-primary/10 font-medium text-ui-primary',
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      {renderOption ? (
                        renderOption(opt, { active, selected })
                      ) : (
                        <div className="flex items-center gap-2.5">
                          {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                          <div className="min-w-0">
                            <div className="truncate">{highlightMatch(opt.label, inputText)}</div>
                            {opt.subtitle && (
                              <div className="truncate text-xs text-ui-muted">{opt.subtitle}</div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    {selected && <CheckIcon className="h-4 w-4 shrink-0 text-ui-secondary" />}
                  </li>
                );
              })
            )}
          </ul>
        )}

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

Autocomplete.displayName = 'Autocomplete';
