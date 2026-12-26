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

export interface SelectOption<TValue extends string = string> {
  value: TValue;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
}

export interface SelectProps<TValue extends string = string> {
  options: readonly SelectOption<TValue>[];
  value?: TValue | null;
  defaultValue?: TValue | null;
  onChange?: (value: TValue | null) => void;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  error?: string;
  helperText?: string;
  floatingLabel?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  required?: boolean;
  isLoading?: boolean;
  emptyText?: string;
  /** Optional async search handler invoked as the user types */
  onSearch?: (query: string) => void;
  /** Custom option row renderer */
  renderOption?: (option: SelectOption<TValue>, state: { selected: boolean; active: boolean }) => ReactNode;
  className?: string;
  containerClassName?: string;
  id?: string;
}

function SelectInner<TValue extends string = string>(
  {
    options,
    value: controlledValue,
    defaultValue = null,
    onChange,
    label,
    placeholder = 'Select an option…',
    searchPlaceholder = 'Search…',
    error,
    helperText,
    floatingLabel = true,
    searchable = true,
    clearable = true,
    disabled = false,
    required = false,
    isLoading = false,
    emptyText = 'No options found',
    onSearch,
    renderOption,
    className,
    containerClassName,
    id,
  }: SelectProps<TValue>,
  ref: React.ForwardedRef<HTMLButtonElement>,
) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;
  const errorId = `${triggerId}-error`;
  const helperId = `${triggerId}-helper`;

  const [internalValue, setInternalValue] = useState<TValue | null>(defaultValue);
  const selectedValue = controlledValue !== undefined ? controlledValue : internalValue;

  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setActiveIndex(-1);
  }, []);

  useClickOutside(containerRef, closeMenu, isOpen);

  const filteredOptions = useMemo(() => {
    if (!searchable || onSearch || !query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description && opt.description.toLowerCase().includes(q)),
    );
  }, [options, query, searchable, onSearch]);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === selectedValue) ?? null,
    [options, selectedValue],
  );

  useEffect(() => {
    if (isOpen && searchable) {
      window.setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  }, [isOpen, searchable]);

  const selectValue = (next: TValue | null) => {
    if (controlledValue === undefined) {
      setInternalValue(next);
    }
    onChange?.(next);
    closeMenu();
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
      case 'Home':
        event.preventDefault();
        setActiveIndex(findNextEnabledIndex(0, 1));
        break;
      case 'End':
        event.preventDefault();
        setActiveIndex(findNextEnabledIndex(filteredOptions.length - 1, -1));
        break;
      case 'Enter':
        event.preventDefault();
        if (activeIndex >= 0 && activeIndex < filteredOptions.length) {
          const opt = filteredOptions[activeIndex];
          if (!opt.disabled) selectValue(opt.value);
        }
        break;
      case 'Escape':
        event.preventDefault();
        closeMenu();
        containerRef.current?.querySelector<HTMLElement>('[role="combobox"]')?.focus();
        break;
    }
  };

  const useFloating = Boolean(label) && floatingLabel;
  const isFloating = isFocused || isOpen || Boolean(selectedOption);

  return (
    <div ref={containerRef} className={cn('relative flex w-full flex-col gap-1.5', useFloating && 'pt-1', containerClassName)}>
      {label && !useFloating && (
        <label htmlFor={triggerId} className="text-sm font-medium text-ui-text">
          {label}
          {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
        </label>
      )}

      <div className="relative">
        <button
          ref={ref}
          id={triggerId}
          type="button"
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onClick={() => {
            if (disabled) return;
            setIsOpen((prev) => !prev);
          }}
          onKeyDown={handleKeyDown}
          className={cn(
            'flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-ui-card px-3.5 text-left text-sm text-ui-text ui-well transition-all duration-200 cursor-pointer',
            'focus:outline-none focus:ring-4',
            'disabled:cursor-not-allowed disabled:bg-ui-bg disabled:opacity-65',
            error
              ? 'border-ui-danger focus:border-ui-danger focus:ring-ui-danger/15'
              : cn(
                  'border-ui-line hover:border-ui-primary/45 focus:border-ui-primary focus:ring-ui-primary/12',
                  isOpen && 'border-ui-primary ring-4 ring-ui-primary/12',
                ),
            className,
          )}
        >
          <span className={cn('flex min-w-0 flex-1 items-center gap-2 truncate', !selectedOption && 'text-ui-muted/65')}>
            {selectedOption?.icon && <span className="shrink-0">{selectedOption.icon}</span>}
            <span className="truncate">
              {selectedOption ? selectedOption.label : useFloating && !isOpen && !isFocused ? '' : placeholder}
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-1 text-ui-muted">
            {isLoading && <Spinner size="xs" tone="primary" />}
            {clearable && selectedOption && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Clear selection"
                onClick={(e) => {
                  e.stopPropagation();
                  selectValue(null);
                }}
                className="rounded p-0.5 hover:bg-ui-surface-subtle hover:text-ui-text"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </span>
            )}
            <ChevronDownIcon
              className={cn('h-4 w-4 transition-transform duration-150', isOpen && 'rotate-180')}
            />
          </span>
        </button>

        {useFloating && label && (
          <label
            htmlFor={triggerId}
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
                  const selected = option.value === selectedValue;
                  const active = index === activeIndex;

                  return (
                    <li
                      key={option.value}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={option.disabled || undefined}
                      onMouseEnter={() => !option.disabled && setActiveIndex(index)}
                      onClick={() => {
                        if (!option.disabled) selectValue(option.value);
                      }}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors select-none',
                        option.disabled
                          ? 'cursor-not-allowed opacity-45'
                          : 'cursor-pointer',
                        active && !option.disabled && 'bg-ui-primary/8',
                        selected && 'bg-ui-primary/10 font-medium text-ui-primary',
                      )}
                    >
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
                      {selected && <CheckIcon className="h-4 w-4 shrink-0 text-ui-secondary" />}
                    </li>
                  );
                })
              )}
            </ul>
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

export const Select = forwardRef(SelectInner) as <TValue extends string = string>(
  props: SelectProps<TValue> & { ref?: React.ForwardedRef<HTMLButtonElement> },
) => ReactNode;
