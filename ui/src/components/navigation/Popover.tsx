'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';

type Point = { x: number; y: number; top: number };

interface FloatingProps {
  position: Point;
  onDismiss: () => void;
  children: ReactNode;
  id: string;
  menu?: boolean;
  className?: string;
  label: string;
}

function Floating({ position, onDismiss, children, id, menu, className, label }: FloatingProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const panel = ref.current!;
    const { width, height } = panel.getBoundingClientRect();
    panel.style.left = Math.max(8, Math.min(position.x, window.innerWidth - width - 8)) + 'px';
    const y = position.y + height + 8 > window.innerHeight ? position.top - height : position.y;
    panel.style.top = Math.max(8, Math.min(y, window.innerHeight - height - 8)) + 'px';
    (panel.querySelector<HTMLElement>('button:enabled,input:enabled') ?? panel).focus({
      preventScroll: true,
    });
  }, [position]);

  useEffect(() => {
    const outside = (e: Event) => {
      if (
        e.target instanceof Node &&
        !ref.current?.contains(e.target) &&
        !(
          e.target instanceof Element &&
          e.target.closest('[aria-controls]')?.getAttribute('aria-controls') === id
        )
      )
        onDismiss();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('scroll', outside, true);
    window.addEventListener('resize', onDismiss);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('scroll', outside, true);
      window.removeEventListener('resize', onDismiss);
    };
  }, [onDismiss, id]);

  return createPortal(
    <div
      id={id}
      ref={ref}
      role={menu ? 'menu' : 'dialog'}
      aria-label={label}
      tabIndex={-1}
      className={cn(
        'ui-floating fixed z-[80] max-h-[min(70dvh,24rem)] w-60 max-w-[calc(100vw-16px)] overflow-auto rounded-2xl p-3 text-sm text-ui-text outline-none',
        className,
      )}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onDismiss();
          document.querySelector<HTMLElement>('[aria-controls="' + id + '"]')?.focus();
        }
        if (menu && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
          e.preventDefault();
          const items = Array.from(
            e.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'),
          );
          const current = items.indexOf(document.activeElement as HTMLButtonElement);
          const index =
            e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? items.length - 1
                : (current + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
          items[index]?.focus();
        }
      }}
    >
      {children}
    </div>,
    document.body,
  );
}

export interface PopoverProps {
  trigger: ReactNode;
  label: string;
  children: ReactNode | ((close: () => void) => ReactNode);
  className?: string;
  triggerClassName?: string;
  disabled?: boolean;
}

export function Popover({
  trigger,
  label,
  children,
  className,
  triggerClassName,
  disabled,
}: PopoverProps) {
  const id = useId();
  const [position, setPosition] = useState<Point | null>(null);
  function close() {
    setPosition(null);
  }
  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-controls={id}
        aria-haspopup="dialog"
        aria-expanded={!!position}
        disabled={disabled}
        className={cn('ui-trigger', triggerClassName)}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPosition(position ? null : { x: r.left, y: r.bottom + 8, top: r.top - 8 });
        }}
      >
        {trigger}
      </button>
      {position && (
        <Floating label={label} position={position} id={id} onDismiss={close} className={className}>
          {typeof children === 'function' ? children(close) : children}
        </Floating>
      )}
    </>
  );
}

export interface ContextMenuProps {
  children: ReactNode;
  label?: string;
  items: readonly { label: string; onSelect: () => void; disabled?: boolean; icon?: ReactNode }[];
  className?: string;
}

export function ContextMenu({ children, items, label = 'Actions', className }: ContextMenuProps) {
  const id = useId();
  const [position, setPosition] = useState<Point | null>(null);
  return (
    <>
      <div
        tabIndex={0}
        aria-haspopup="menu"
        aria-controls={id}
        aria-expanded={!!position}
        className={className}
        onContextMenu={(e) => {
          e.preventDefault();
          setPosition({ x: e.clientX, y: e.clientY, top: e.clientY });
        }}
        onKeyDown={(e) => {
          if (
            e.key === 'ContextMenu' ||
            (e.key === 'F10' && e.shiftKey) ||
            (e.key === 'Enter' && e.target === e.currentTarget)
          ) {
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            setPosition({ x: r.left, y: r.bottom, top: r.top });
          }
        }}
      >
        {children}
      </div>
      {position && (
        <Floating
          label={label}
          menu
          position={position}
          id={id}
          onDismiss={() => setPosition(null)}
          className="w-48 p-1.5"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 hover:bg-ui-secondary/10 focus:bg-ui-secondary/10 disabled:opacity-50"
              onClick={() => {
                setPosition(null);
                item.onSelect();
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </Floating>
      )}
    </>
  );
}
