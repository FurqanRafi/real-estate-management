'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface SidebarItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon?: ReactNode;
  badge?: number | string;
  active?: boolean;
  collapsed?: boolean;
  /** "dark" fits the navy gradient sidebar (bg-ui-primary-gradient); "light" fits card/white sidebars */
  tone?: 'dark' | 'light';
  href?: string;
}

export const SidebarItem = forwardRef<HTMLButtonElement, SidebarItemProps>(
  (
    {
      label,
      icon,
      badge,
      active = false,
      collapsed = false,
      tone = 'dark',
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    const isDark = tone === 'dark';

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        title={collapsed ? label : undefined}
        aria-label={label}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 select-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring',
          disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
          collapsed && 'justify-center px-2',
          isDark
            ? active
              ? 'bg-white/12 text-ui-primary-foreground shadow-sm'
              : 'text-ui-primary-foreground/75 hover:bg-white/8 hover:text-ui-primary-foreground'
            : active
              ? 'ui-active text-ui-text'
              : 'text-ui-muted hover:bg-ui-surface-subtle hover:text-ui-text',
          className,
        )}
        {...props}
      >
        {active && isDark && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-ui-secondary"
          />
        )}

        {icon && (
          <span
            className={cn(
              'inline-flex h-5 w-5 shrink-0 items-center justify-center transition-colors',
              active
                ? 'text-ui-secondary'
                : isDark
                  ? 'text-ui-primary-foreground/70 group-hover:text-ui-primary-foreground'
                  : 'text-ui-muted group-hover:text-ui-primary',
            )}
          >
            {icon}
          </span>
        )}

        {!collapsed && <span className="min-w-0 flex-1 truncate text-left">{label}</span>}

        {!collapsed && badge !== undefined && (
          <span
            className={cn(
              'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
              active
                ? 'bg-ui-secondary text-ui-secondary-foreground'
                : isDark
                  ? 'bg-white/15 text-ui-primary-foreground'
                  : 'bg-ui-line text-ui-muted',
            )}
          >
            {badge}
          </span>
        )}
      </button>
    );
  },
);

SidebarItem.displayName = 'SidebarItem';
