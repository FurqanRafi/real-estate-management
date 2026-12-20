'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Spinner } from '../feedback/Spinner';
import type { ButtonSize, ButtonVariant } from './Button';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible label is required since IconButton has no visible text */
  'aria-label': string;
  icon: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  rounded?: 'default' | 'full';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-ui-primary-gradient text-ui-primary-foreground shadow-sm hover:opacity-95 border border-transparent',
  secondary:
    'bg-ui-secondary text-ui-secondary-foreground shadow-sm hover:bg-ui-secondary-hover border border-transparent',
  outline:
    'bg-ui-card text-ui-text border border-ui-line hover:bg-ui-surface-subtle hover:border-ui-primary/40',
  ghost:
    'bg-transparent text-ui-muted hover:text-ui-text hover:bg-ui-primary/8 border border-transparent',
  danger:
    'bg-ui-danger text-white shadow-sm hover:opacity-92 border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-11 w-11 text-base',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon,
      variant = 'ghost',
      size = 'md',
      isLoading = false,
      rounded = 'default',
      disabled,
      type = 'button',
      className,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          'inline-flex shrink-0 items-center justify-center transition-all duration-150 select-none cursor-pointer',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring focus-visible:ring-offset-2 focus-visible:ring-offset-ui-bg',
          'disabled:pointer-events-none disabled:opacity-55',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          rounded === 'full' ? 'rounded-full' : 'rounded-lg',
          className,
        )}
        {...props}
      >
        {isLoading ? <Spinner size={size === 'lg' ? 'sm' : 'xs'} tone="current" /> : icon}
      </button>
    );
  },
);

IconButton.displayName = 'IconButton';
