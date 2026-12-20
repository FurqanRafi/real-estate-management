'use client';

import {
  forwardRef,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';

export type SwitchSize = 'sm' | 'md' | 'lg';

export interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  size?: SwitchSize;
  containerClassName?: string;
}

const TRACK_SIZE: Record<SwitchSize, string> = {
  sm: 'h-5 w-9',
  md: 'h-6 w-11',
  lg: 'h-7 w-13',
};

const THUMB_SIZE: Record<SwitchSize, { base: string; translate: string }> = {
  sm: { base: 'h-3.5 w-3.5', translate: 'translate-x-4' },
  md: { base: 'h-4.5 w-4.5', translate: 'translate-x-5' },
  lg: { base: 'h-5.5 w-5.5', translate: 'translate-x-6' },
};

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      id,
      checked: controlledChecked,
      defaultChecked = false,
      onCheckedChange,
      label,
      description,
      size = 'md',
      disabled = false,
      className,
      containerClassName,
      onClick,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const switchId = id ?? generatedId;
    const labelId = `${switchId}-label`;

    const [internalChecked, setInternalChecked] = useState(defaultChecked);
    const isChecked = controlledChecked !== undefined ? controlledChecked : internalChecked;

    const toggle = () => {
      if (disabled) return;
      const next = !isChecked;
      if (controlledChecked === undefined) {
        setInternalChecked(next);
      }
      onCheckedChange?.(next);
    };

    return (
      <div
        className={cn(
          'inline-flex items-start gap-3',
          disabled && 'opacity-60',
          containerClassName,
        )}
      >
        <button
          ref={ref}
          id={switchId}
          type="button"
          role="switch"
          aria-checked={isChecked}
          aria-labelledby={label ? labelId : undefined}
          disabled={disabled}
          onClick={(e) => {
            toggle();
            onClick?.(e);
          }}
          className={cn(
            'relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors duration-200',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring focus-visible:ring-offset-2 focus-visible:ring-offset-ui-bg',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            isChecked ? 'bg-ui-primary' : 'bg-ui-line',
            TRACK_SIZE[size],
            className,
          )}
          {...props}
        >
          <span
            className={cn(
              'pointer-events-none inline-block rounded-full bg-ui-card shadow-sm transition-transform duration-200',
              THUMB_SIZE[size].base,
              isChecked ? THUMB_SIZE[size].translate : 'translate-x-0.5',
            )}
          />
        </button>

        {(label || description) && (
          <label
            id={labelId}
            htmlFor={switchId}
            className={cn(
              'flex flex-col select-none',
              disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            )}
          >
            {label && <span className="text-sm font-medium leading-snug text-ui-text">{label}</span>}
            {description && <span className="text-xs text-ui-muted">{description}</span>}
          </label>
        )}
      </div>
    );
  },
);

Switch.displayName = 'Switch';
