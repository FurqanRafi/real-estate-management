'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { cn } from '../../utils/cn';
import { Spinner } from '../feedback/Spinner';
import { CloseIcon, SearchIcon } from '../icons/Icons';

export interface SearchScopeOption {
  value: string;
  label: string;
}

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'size'> {
  value?: string;
  defaultValue?: string;
  /** Fires immediately on every keystroke */
  onChange?: (value: string) => void;
  /** Fires after `debounceMs` once the user pauses typing, or immediately on Enter */
  onSearch?: (value: string, scope?: string) => void;
  debounceMs?: number;
  isLoading?: boolean;
  clearable?: boolean;
  /** Optional shortcut hint badge (e.g. "⌘K" or "/"); pressing "/" focuses when enableSlashShortcut is true */
  shortcutHint?: string;
  enableSlashShortcut?: boolean;
  /** Optional entity scope dropdown (e.g. All, Students, Courses, Teachers) */
  scopes?: readonly SearchScopeOption[];
  scope?: string;
  onScopeChange?: (scope: string) => void;
  size?: 'sm' | 'md' | 'lg';
  containerClassName?: string;
}

const SIZE_CLASSES = {
  sm: 'h-9 text-xs',
  md: 'h-11 text-sm',
  lg: 'h-12 text-base',
} as const;

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value: controlledValue,
      defaultValue = '',
      onChange,
      onSearch,
      debounceMs = 300,
      isLoading = false,
      clearable = true,
      shortcutHint,
      enableSlashShortcut = false,
      scopes,
      scope: controlledScope,
      onScopeChange,
      size = 'md',
      placeholder = 'Search…',
      disabled = false,
      className,
      containerClassName,
      onKeyDown,
      ...props
    },
    forwardedRef,
  ) => {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const [internalScope, setInternalScope] = useState(scopes?.[0]?.value ?? '');
    const inputRef = useRef<HTMLInputElement | null>(null);

    const currentValue = controlledValue !== undefined ? controlledValue : internalValue;
    const currentScope = controlledScope !== undefined ? controlledScope : internalScope;
    const lastSearch = useRef({ value: currentValue, scope: currentScope });
    const search = useCallback((value: string) => {
      lastSearch.current = { value, scope: currentScope };
      onSearch?.(value, currentScope || undefined);
    }, [currentScope, onSearch]);

    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    useEffect(() => {
      if (disabled || !onSearch) return;
      const previous = lastSearch.current;
      if (previous.value === currentValue && previous.scope === currentScope) return;
      const timeout = window.setTimeout(() => {
        if (lastSearch.current === previous) search(currentValue);
      }, previous.scope !== currentScope ? 0 : debounceMs);
      return () => window.clearTimeout(timeout);
    }, [currentValue, currentScope, debounceMs, disabled, onSearch, search]);

    useEffect(() => {
      if (!enableSlashShortcut || disabled) return;
      const onGlobalKey = (event: globalThis.KeyboardEvent) => {
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
        if (document.querySelector('[aria-modal="true"]') && !inputRef.current?.closest('[aria-modal="true"]')) return;
        const target = event.target as HTMLElement | null;
        const isEditable =
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable);
        if (!isEditable && event.key === '/') {
          event.preventDefault();
          inputRef.current?.focus();
        }
      };
      document.addEventListener('keydown', onGlobalKey);
      return () => document.removeEventListener('keydown', onGlobalKey);
    }, [enableSlashShortcut, disabled]);

    const updateValue = (next: string) => {
      if (controlledValue === undefined) {
        setInternalValue(next);
      }
      onChange?.(next);
    };

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
      updateValue(event.target.value);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      if (event.key === 'Enter') {
        search(currentValue);
      } else if (event.key === 'Escape' && currentValue) {
        event.preventDefault();
        updateValue('');
        search('');
      }
    };

    return (
      <div
        className={cn(
          'flex w-full items-center overflow-hidden rounded-xl border border-ui-line bg-ui-card ui-well transition-all duration-200 hover:border-ui-primary/45',
          'focus-within:border-ui-primary focus-within:ring-4 focus-within:ring-ui-primary/12',
          disabled && 'cursor-not-allowed bg-ui-bg opacity-65',
          SIZE_CLASSES[size],
          containerClassName,
        )}
      >
        {scopes && scopes.length > 0 && (
          <select
            aria-label="Search category"
            value={currentScope}
            disabled={disabled}
            onChange={(e) => {
              const next = e.target.value;
              if (controlledScope === undefined) setInternalScope(next);
              onScopeChange?.(next);
            }}
            className="h-full shrink-0 border-r border-ui-line bg-ui-surface-subtle px-2.5 text-xs font-medium text-ui-text focus:outline-none cursor-pointer"
          >
            {scopes.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        )}

        <div className="relative flex flex-1 items-center">
          <SearchIcon className="pointer-events-none absolute left-3 h-4 w-4 text-ui-muted" />
          <input
            ref={setRefs}
            type="search"
            role="searchbox"
            value={currentValue}
            disabled={disabled}
            placeholder={placeholder}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className={cn(
              'h-full w-full bg-transparent pl-9 pr-3 text-ui-text placeholder:text-ui-muted/75 focus:outline-none',
              '[&::-webkit-search-cancel-button]:hidden',
              className,
            )}
            {...props}
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5 pr-2.5">
          {isLoading && <Spinner size="xs" tone="primary" />}
          {clearable && currentValue && !disabled && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                updateValue('');
                search('');
                inputRef.current?.focus();
              }}
              className="rounded p-0.5 text-ui-muted transition-colors hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          )}
          {shortcutHint && !currentValue && (
            <kbd className="hidden rounded border border-ui-line bg-ui-surface-subtle px-1.5 py-0.5 font-mono text-[10px] font-medium text-ui-muted sm:inline-block">
              {shortcutHint}
            </kbd>
          )}
        </div>
      </div>
    );
  },
);

SearchInput.displayName = 'SearchInput';
