'use client';

import { useId, useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { ChevronDownIcon } from '../icons/Icons';

export interface AccordionItem {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export type AccordionVariant = 'default' | 'bordered' | 'separated';

export interface AccordionProps {
  items: readonly AccordionItem[];
  type?: 'single' | 'multiple';
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (openIds: string[]) => void;
  variant?: AccordionVariant;
  className?: string;
}

export function Accordion({
  items,
  type = 'single',
  value: controlledValue,
  defaultValue = [],
  onValueChange,
  variant = 'bordered',
  className,
}: AccordionProps) {
  const baseId = useId();
  const [internalOpen, setInternalOpen] = useState<string[]>(() => [...defaultValue]);
  const openIds = controlledValue ?? internalOpen;

  const toggleItem = (id: string) => {
    const isOpen = openIds.includes(id);
    let next: string[];
    if (type === 'single') {
      next = isOpen ? [] : [id];
    } else {
      next = isOpen ? openIds.filter((x) => x !== id) : [...openIds, id];
    }
    if (controlledValue === undefined) setInternalOpen(next);
    onValueChange?.(next);
  };

  return (
    <div
      className={cn(
        'w-full',
        variant === 'bordered' && 'divide-y divide-ui-line overflow-hidden rounded-xl border border-ui-line bg-ui-card',
        variant === 'default' && 'divide-y divide-ui-line',
        variant === 'separated' && 'flex flex-col gap-2.5',
        className,
      )}
    >
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const triggerId = `${baseId}-trigger-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div
            key={item.id}
            className={cn(
              variant === 'separated' &&
                'overflow-hidden ui-raised min-w-0 rounded-2xl',
            )}
          >
            <button
              id={triggerId}
              type="button"
              disabled={item.disabled}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => !item.disabled && toggleItem(item.id)}
              className={cn(
                'flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ui-ring',
                item.disabled
                  ? 'cursor-not-allowed opacity-50'
                  : 'cursor-pointer hover:bg-ui-surface-subtle',
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                {item.icon && (
                  <span className="inline-flex shrink-0 text-ui-primary">{item.icon}</span>
                )}
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ui-text">{item.title}</div>
                  {item.subtitle && (
                    <div className="text-xs text-ui-muted">{item.subtitle}</div>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                {item.badge}
                <ChevronDownIcon
                  className={cn(
                    'h-4 w-4 text-ui-muted transition-transform duration-200',
                    isOpen && 'rotate-180 text-ui-primary',
                  )}
                />
              </div>
            </button>

            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="border-t border-ui-line/70 px-4 py-3.5 text-sm leading-relaxed text-ui-text animate-[ui-fade-in_140ms_ease-out]"
              >
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
