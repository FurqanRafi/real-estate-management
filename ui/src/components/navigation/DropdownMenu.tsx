'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';
import { useClickOutside } from '../../hooks/useClickOutside';

export interface DropdownMenuActionItem {
  type?: 'item';
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  shortcut?: string;
  destructive?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export interface DropdownMenuDividerItem {
  type: 'divider';
  id?: string;
}

export interface DropdownMenuLabelItem {
  type: 'label';
  id?: string;
  label: ReactNode;
}

export type DropdownMenuItem =
  | DropdownMenuActionItem
  | DropdownMenuDividerItem
  | DropdownMenuLabelItem;

export interface DropdownMenuProps {
  trigger: ReactNode;
  items: readonly DropdownMenuItem[];
  align?: 'left' | 'right';
  className?: string;
  menuClassName?: string;
}

export function DropdownMenu({
  trigger,
  items,
  align = 'right',
  className,
  menuClassName,
}: DropdownMenuProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const actionableIndices = items
    .map((item, index) => (item.type !== 'divider' && item.type !== 'label' && !item.disabled ? index : -1))
    .filter((i) => i !== -1);

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);

  useClickOutside(containerRef, close, open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setOpen(true);
        setActiveIndex(actionableIndices[0] ?? -1);
      }
      return;
    }

    if (actionableIndices.length === 0) return;

    const pos = actionableIndices.indexOf(activeIndex);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex(actionableIndices[(pos + 1) % actionableIndices.length]);
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(
          actionableIndices[(pos <= 0 ? actionableIndices.length - 1 : pos - 1)],
        );
        break;
      case 'Home':
        event.preventDefault();
        setActiveIndex(actionableIndices[0]);
        break;
      case 'End':
        event.preventDefault();
        setActiveIndex(actionableIndices[actionableIndices.length - 1]);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (activeIndex >= 0) {
          const item = items[activeIndex];
          if (item && item.type !== 'divider' && item.type !== 'label' && !item.disabled) {
            item.onSelect();
            close();
          }
        }
        break;
      case 'Escape':
        event.preventDefault();
        close();
        break;
    }
  };

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      className={cn('relative inline-flex', className)}
    >
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex focus:outline-none"
      >
        {trigger}
      </div>

      {open && (
        <div
          id={menuId}
          role="menu"
          className={cn(
            'absolute top-full z-40 mt-1.5 min-w-52 rounded-xl border border-ui-line bg-ui-card p-1.5 shadow-lg',
            'animate-[ui-scale-in_120ms_ease-out]',
            align === 'right' ? 'right-0' : 'left-0',
            menuClassName,
          )}
        >
          {items.map((item, idx) => {
            if (item.type === 'divider') {
              return (
                <div
                  key={item.id ?? `divider-${idx}`}
                  role="separator"
                  className="my-1.5 h-px bg-ui-line"
                />
              );
            }

            if (item.type === 'label') {
              return (
                <div
                  key={item.id ?? `label-${idx}`}
                  className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ui-muted"
                >
                  {item.label}
                </div>
              );
            }

            const isActive = idx === activeIndex;

            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onMouseEnter={() => !item.disabled && setActiveIndex(idx)}
                onClick={() => {
                  if (item.disabled) return;
                  item.onSelect();
                  close();
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                  item.disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
                  item.destructive
                    ? cn(
                        'text-ui-danger',
                        isActive && !item.disabled && 'bg-ui-danger-bg',
                      )
                    : cn(
                        'text-ui-text',
                        isActive && !item.disabled && 'bg-ui-primary/8 text-ui-primary',
                      ),
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {item.icon && (
                    <span
                      className={cn(
                        'inline-flex h-4 w-4 shrink-0 items-center justify-center',
                        item.destructive ? 'text-ui-danger' : 'text-ui-muted',
                      )}
                    >
                      {item.icon}
                    </span>
                  )}
                  <span className="truncate">{item.label}</span>
                </span>

                {item.shortcut && (
                  <span className="shrink-0 text-[11px] font-medium text-ui-muted">
                    {item.shortcut}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
