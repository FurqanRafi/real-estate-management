'use client';

import {
  forwardRef,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';

export interface TabItem<TValue extends string = string> {
  value: TValue;
  label: ReactNode;
  icon?: ReactNode;
  badge?: number | string;
  disabled?: boolean;
  content?: ReactNode;
}

export type TabsVariant = 'underline' | 'pill';

export interface TabsProps<TValue extends string = string> {
  items: readonly TabItem<TValue>[];
  value?: TValue;
  defaultValue?: TValue;
  onChange?: (value: TValue) => void;
  variant?: TabsVariant;
  fullWidth?: boolean;
  className?: string;
  listClassName?: string;
  panelClassName?: string;
  /** Optional custom render for active tab content when `item.content` is omitted */
  children?: ReactNode;
}

function TabsInner<TValue extends string = string>(
  {
    items,
    value: controlledValue,
    defaultValue,
    onChange,
    variant = 'underline',
    fullWidth = false,
    className,
    listClassName,
    panelClassName,
    children,
  }: TabsProps<TValue>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const baseId = useId();
  const firstEnabled = items.find((item) => !item.disabled)?.value ?? items[0]?.value;
  const [internalValue, setInternalValue] = useState<TValue | undefined>(
    defaultValue ?? firstEnabled,
  );

  const activeValue = controlledValue !== undefined ? controlledValue : internalValue;
  const tabRefs = useRef<Map<TValue, HTMLButtonElement | null>>(new Map());

  const selectTab = (next: TValue) => {
    if (controlledValue === undefined) {
      setInternalValue(next);
    }
    onChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const enabledIndices = items
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx !== -1);

    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(currentIndex);
    let targetIndex: number | null = null;

    switch (event.key) {
      case 'ArrowRight':
        targetIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
        break;
      case 'ArrowLeft':
        targetIndex =
          enabledIndices[(currentPos - 1 + enabledIndices.length) % enabledIndices.length];
        break;
      case 'Home':
        targetIndex = enabledIndices[0];
        break;
      case 'End':
        targetIndex = enabledIndices[enabledIndices.length - 1];
        break;
      default:
        return;
    }

    event.preventDefault();
    const targetItem = items[targetIndex];
    if (targetItem) {
      selectTab(targetItem.value);
      tabRefs.current.get(targetItem.value)?.focus();
    }
  };

  const activeItem = items.find((item) => item.value === activeValue);

  return (
    <div ref={ref} className={cn('w-full', className)}>
      <div
        role="tablist"
        aria-orientation="horizontal"
        className={cn(
          'flex items-center overflow-x-auto',
          variant === 'underline'
            ? 'gap-1 border-b border-ui-line'
            : 'gap-1 rounded-xl bg-ui-bg p-1 border border-ui-line/70',
          fullWidth && 'w-full',
          listClassName,
        )}
      >
        {items.map((item, index) => {
          const isSelected = item.value === activeValue;
          const tabId = `${baseId}-tab-${item.value}`;
          const panelId = `${baseId}-panel-${item.value}`;

          return (
            <button
              key={item.value}
              ref={(el) => {
                tabRefs.current.set(item.value, el);
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              disabled={item.disabled}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => {
                if (!item.disabled) selectTab(item.value);
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                'relative inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium transition-all duration-150 select-none',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring',
                item.disabled
                  ? 'cursor-not-allowed opacity-45'
                  : 'cursor-pointer',
                fullWidth && 'flex-1',
                variant === 'underline' && [
                  'border-b-2 px-4 py-2.5 -mb-px',
                  isSelected
                    ? 'border-ui-secondary text-ui-primary'
                    : 'border-transparent text-ui-muted hover:border-ui-line hover:text-ui-text',
                ],
                variant === 'pill' && [
                  'rounded-lg px-3.5 py-2',
                  isSelected
                    ? 'bg-ui-primary-gradient text-ui-primary-foreground shadow-sm'
                    : 'text-ui-muted hover:bg-ui-card/70 hover:text-ui-text',
                ],
              )}
            >
              {item.icon && <span className="inline-flex shrink-0">{item.icon}</span>}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={cn(
                    'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                    variant === 'pill' && isSelected
                      ? 'bg-white/20 text-ui-primary-foreground'
                      : isSelected
                        ? 'bg-ui-secondary/15 text-ui-secondary'
                        : 'bg-ui-line/80 text-ui-muted',
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeItem?.content !== undefined && (
        <div
          id={`${baseId}-panel-${activeItem.value}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.value}`}
          tabIndex={0}
          className={cn('pt-4 focus:outline-none', panelClassName)}
        >
          {activeItem.content}
        </div>
      )}

      {children}
    </div>
  );
}

export const Tabs = forwardRef(TabsInner) as <TValue extends string = string>(
  props: TabsProps<TValue> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => ReactNode;
