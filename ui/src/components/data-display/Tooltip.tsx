'use client';

import { useId, useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: ReactNode;
  placement?: TooltipPlacement;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

const PLACEMENT_CLASSES: Record<TooltipPlacement, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

const ARROW_CLASSES: Record<TooltipPlacement, string> = {
  top: 'top-full left-1/2 -translate-x-1/2 -mt-1 border-t-ui-primary',
  bottom: 'bottom-full left-1/2 -translate-x-1/2 -mb-1 border-b-ui-primary',
  left: 'left-full top-1/2 -translate-y-1/2 -ml-1 border-l-ui-primary',
  right: 'right-full top-1/2 -translate-y-1/2 -mr-1 border-r-ui-primary',
};

export function Tooltip({
  content,
  placement = 'top',
  disabled = false,
  className,
  children,
}: TooltipProps) {
  const tooltipId = useId();
  const [visible, setVisible] = useState(false);

  if (disabled) {
    return <>{children}</>;
  }

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      aria-describedby={visible ? tooltipId : undefined}
    >
      {children}
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            'pointer-events-none absolute z-50 w-max max-w-xs rounded-lg bg-ui-primary px-2.5 py-1.5 text-xs font-medium text-ui-primary-foreground shadow-md',
            'animate-[ui-fade-in_120ms_ease-out]',
            PLACEMENT_CLASSES[placement],
            className,
          )}
        >
          {content}
          <span
            aria-hidden="true"
            className={cn(
              'absolute h-0 w-0 border-4 border-transparent',
              ARROW_CLASSES[placement],
            )}
          />
        </span>
      )}
    </span>
  );
}
