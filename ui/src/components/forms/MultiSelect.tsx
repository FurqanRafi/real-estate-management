'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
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
import { CheckIcon, ChevronDownIcon, CloseIcon, SearchIcon } from '../icons/Icons';
import type { SelectOption } from './Select';

export interface MultiSelectProps<TValue extends string = string> {
  options: readonly SelectOption<TValue>[];
  value?: readonly TValue[];
  defaultValue?: readonly TValue[];
  onChange?: (values: TValue[]) => void;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  error?: string;
  helperText?: string;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  required?: boolean;
  isLoading?: boolean;
  emptyText?: string;
  /** Maximum pills rendered before collapsing into a "+N more" pill */
  maxVisibleTags?: number;
  onSearch?: (query: string) => void;
  renderOption?: (
    option: SelectOption<TValue>,
    state: { selected: boolean; active: boolean },
  ) => ReactNode;
  className?: string;
  containerClassName?: string;
  id?: string;
}

function MultiSelectInner<TValue extends string = string>(
  {
    options,
    value: controlledValue,
    defaultValue = [],
    onChange,
    label,
    placeholder = 'Select options…',
    searchPlaceholder = 'Search options…',
    error,
    helperText,
    searchable = true,
    clearable = true,
    disabled = false,
    required = false,
    isLoading = false,
    emptyText = 'No matching options',
    maxVisibleTags,
    onSearch,
    renderOption,
    className,
    containerClassName,
    id,
  }: MultiSelectProps<TValue>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const listboxId = `${controlId}-listbox`;
  const errorId = `${controlId}-error`;
  const helperId = `${controlId}-helper`;

  const [internalValues, setInternalValues] = useState<TValue[]>(() => [...defaultValue]);
  const selectedValues = controlledValue ?? internalValues;
  const selectedSet = useMemo(() => new Set<TValue>(selectedValues), [selectedValues]);

  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setActiveIndex(-1);
  }, []);

  useClickOutside(containerRef, closeMenu, isOpen);

  useEffect(() => {
    if (isOpen && searchable) {
      window.setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  }, [isOpen, searchable]);

  const filteredOptions = useMemo(() => {
    if (!searchable || onSearch || !query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description && opt.description.toLowerCase().includes(q)),
    );
  }, [options, query, searchable, onSearch]);

  const optionMap = useMemo(() => {
    const map = new Map<TValue, SelectOption<TValue>>();
    for (const opt of options) map.set(opt.value, opt);
    return map;
  }, [options]);

  const commitValues = (next: TValue[]) => {
    if (controlledValue === undefined) {
      setInternalValues(next);
    }
    onChange?.(next);
  };

  const toggleOption = (val: TValue) => {
    if (selectedSet.has(val)) {
      commitValues(selectedValues.filter((v) => v !== val));
    } else {
      commitValues([...selectedValues, val]);
    }
  };

  const removeOption = (val: TValue) => {
    commitValues(selectedValues.filter((v) => v !== val));
  };

  const findNextEnabledIndex = (start: number, direction: 1 | -1): number => {
    const len = filteredOptions.length;
    if (len === 0) return -1;
    for (let step = 0; step < len; step += 1) {
      const idx = (start + direction * step + len) % len;
      if (!filteredOptions[idx].disabled) return idx;
    }
    return -1;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;

    if (!isOpen) {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setIsOpen(true);
        setActiveIndex(findNextEnabledIndex(0, 1));
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((prev) => findNextEnabledIndex(prev + 1, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((prev) =>
          findNextEnabledIndex(prev <= 0 ? filteredOptions.length - 1 : prev - 1, -1),
        );
        break;
      case 'Enter':
        event.preventDefault();
        if (activeIndex >= 0 && activeIndex < filteredOptions.length) {
          const opt = filteredOptions[activeIndex];
          if (!opt.disabled) toggleOption(opt.value);
        }
        break;
      case 'Escape':
        event.preventDefault();
        closeMenu();
        containerRef.current?.querySelector<HTMLElement>('[role="combobox"]')?.focus();
        break;
    }
  };

  const visibleValues =
    maxVisibleTags !== undefined ? selectedValues.slice(0, maxVisibleTags) : selectedValues;
  const hiddenCount =
    maxVisibleTags !== undefined ? Math.max(0, selectedValues.length - maxVisibleTags) : 0;
  const useFloating = Boolean(label);
  const isFloating = isFocused || isOpen || selectedValues.length > 0;

  return (
    <div ref={containerRef} className={cn('relative flex w-full flex-col gap-1.5', useFloating && 'pt-1', containerClassName)}>
      <div className="relative">
        <div
          ref={ref}
          id={controlId}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          aria-disabled={disabled || undefined}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onClick={() => {
            if (!disabled) setIsOpen((prev) => !prev);
          }}
          onKeyDown={handleKeyDown}
          className={cn(
            'flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border bg-ui-card px-3 py-1.5 text-sm text-ui-text ui-well transition-all duration-200',
            'focus:outline-none focus:ring-4',
            disabled
              ? 'cursor-not-allowed bg-ui-bg opacity-65'
              : 'cursor-pointer',
            error
              ? 'border-ui-danger focus:border-ui-danger focus:ring-ui-danger/15'
              : cn(
                  'border-ui-line hover:border-ui-primary/45 focus:border-ui-primary focus:ring-ui-primary/12',
                  isOpen && 'border-ui-primary ring-4 ring-ui-primary/12',
                ),
            className,
          )}
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            {selectedValues.length === 0 ? (
              <span className="px-0.5 text-ui-muted/65">
                {useFloating && !isOpen && !isFocused ? '\u00A0' : placeholder}
              </span>
            ) : (
              <>
                {visibleValues.map((val) => {
                  const opt = optionMap.get(val);
                  return (
                    <span
                      key={val}
                      className="inline-flex items-center gap-1 rounded-md border border-ui-primary/20 bg-ui-primary/8 px-2 py-0.5 text-xs font-medium text-ui-primary"
                    >
                      <span className="max-w-40 truncate">{opt?.label ?? val}</span>
                      {!disabled && (
                        <button
                          type="button"
                          aria-label={`Remove ${opt?.label ?? val}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeOption(val);
                          }}
                          className="rounded-sm p-0.5 text-ui-primary/70 transition-colors hover:bg-ui-primary/15 hover:text-ui-primary cursor-pointer"
                        >
                          <CloseIcon className="h-3 w-3" />
                        </button>
                      )}
                    </span>
                  );
                })}
                {hiddenCount > 0 && (
                  <span className="inline-flex items-center rounded-md bg-ui-secondary/15 px-2 py-0.5 text-xs font-medium text-ui-secondary">
                    +{hiddenCount} more
                  </span>
                )}
              </>
            )}
          </div>

          <span className="flex shrink-0 items-center gap-1 text-ui-muted">
            {isLoading && <Spinner size="xs" tone="primary" />}
            {clearable && selectedValues.length > 0 && !disabled && (
              <button
                type="button"
                aria-label="Clear all selected options"
                onClick={(e) => {
                  e.stopPropagation();
                  commitValues([]);
                }}
                className="rounded p-0.5 hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            )}
            <ChevronDownIcon
              className={cn('h-4 w-4 transition-transform duration-150', isOpen && 'rotate-180')}
            />
          </span>
        </div>

        {useFloating && label && (
          <label
            htmlFor={controlId}
            className={cn(
              'pointer-events-none absolute z-10 origin-left select-none transition-all duration-200 ease-out',
              isFloating
                ? '-top-2.5 left-3 translate-y-0 rounded-sm bg-ui-card px-1.5 text-[11px] font-semibold leading-none tracking-wide'
                : 'top-1/2 left-3.5 -translate-y-1/2 bg-transparent px-0 text-sm font-normal',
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

        {isOpen && (
          <div
            className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-ui-line bg-ui-card shadow-lg animate-[ui-scale-in_120ms_ease-out]"
            onKeyDown={handleKeyDown}
          >
            {searchable && (
              <div className="flex items-center gap-2 border-b border-ui-line px-3 py-2">
                <SearchIcon className="h-4 w-4 shrink-0 text-ui-muted" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    const next = e.target.value;
                    setQuery(next);
                    setActiveIndex(0);
                    onSearch?.(next);
                  }}
                  placeholder={searchPlaceholder}
                  className="w-full bg-transparent text-sm text-ui-text placeholder:text-ui-muted/75 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      onSearch?.('');
                    }}
                    aria-label="Clear search"
                    className="text-ui-muted hover:text-ui-text cursor-pointer"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            <ul
              id={listboxId}
              role="listbox"
              aria-multiselectable="true"
              aria-label={label ?? 'Options'}
              className="max-h-60 overflow-y-auto p-1"
            >
              {isLoading ? (
                <li className="flex items-center justify-center gap-2 py-6 text-sm text-ui-muted">
                  <Spinner size="sm" tone="primary" />
                  <span>Loading options…</span>
                </li>
              ) : filteredOptions.length === 0 ? (
                <li className="py-6 text-center text-sm text-ui-muted">{emptyText}</li>
              ) : (
                filteredOptions.map((option, index) => {
                  const selected = selectedSet.has(option.value);
                  const active = index === activeIndex;

                  return (
                    <li
                      key={option.value}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={option.disabled || undefined}
                      onMouseEnter={() => !option.disabled && setActiveIndex(index)}
                      onClick={() => {
                        if (!option.disabled) toggleOption(option.value);
                      }}
                      className={cn(
                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors select-none',
                        option.disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
                        active && !option.disabled && 'bg-ui-primary/8',
                        selected && 'bg-ui-primary/6 font-medium text-ui-primary',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                          selected
                            ? 'border-ui-primary bg-ui-primary text-ui-primary-foreground'
                            : 'border-ui-line bg-ui-card',
                        )}
                      >
                        {selected && <CheckIcon className="h-3 w-3" />}
                      </span>

                      <div className="min-w-0 flex-1">
                        {renderOption ? (
                          renderOption(option, { selected, active })
                        ) : (
                          <div className="flex items-center gap-2">
                            {option.icon && <span className="shrink-0">{option.icon}</span>}
                            <div className="min-w-0">
                              <div className="truncate">{option.label}</div>
                              {option.description && (
                                <div className="truncate text-xs text-ui-muted">{option.description}</div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })
              )}
            </ul>

            {selectedValues.length > 0 && clearable && (
              <div className="flex items-center justify-between border-t border-ui-line bg-ui-surface-subtle px-3 py-2 text-xs">
                <span className="text-ui-muted">{selectedValues.length} selected</span>
                <button
                  type="button"
                  onClick={() => commitValues([])}
                  className="font-medium text-ui-primary hover:text-ui-secondary cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>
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
}

export const MultiSelect = forwardRef(MultiSelectInner) as <TValue extends string = string>(
  props: MultiSelectProps<TValue> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => ReactNode;
