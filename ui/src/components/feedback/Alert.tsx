'use client';

import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoCircleIcon,
} from '../icons/Icons';

export type AlertVariant = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: AlertVariant;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
}

const VARIANT_STYLES: Record<AlertVariant, string> = {
  info: 'bg-ui-info-bg border-ui-info-border text-ui-info-text',
  success: 'bg-ui-success-bg border-ui-success-border text-ui-success-text',
  warning: 'bg-ui-warning-bg border-ui-warning-border text-ui-warning-text',
  danger: 'bg-ui-danger-bg border-ui-danger-border text-ui-danger-text',
};

const ICON_COLOR: Record<AlertVariant, string> = {
  info: 'text-ui-info',
  success: 'text-ui-success',
  warning: 'text-ui-warning',
  danger: 'text-ui-danger',
};

function DefaultAlertIcon({ variant }: { variant: AlertVariant }) {
  const cls = cn('h-5 w-5 shrink-0', ICON_COLOR[variant]);
  switch (variant) {
    case 'success':
      return <CheckCircleIcon className={cls} />;
    case 'warning':
      return <AlertTriangleIcon className={cls} />;
    case 'danger':
      return <AlertCircleIcon className={cls} />;
    default:
      return <InfoCircleIcon className={cls} />;
  }
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      variant = 'info',
      title,
      description,
      icon,
      dismissible = false,
      onDismiss,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        role={variant === 'danger' || variant === 'warning' ? 'alert' : 'status'}
        className={cn(
          'relative flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
          VARIANT_STYLES[variant],
          className,
        )}
        {...props}
      >
        <span className="mt-0.5 shrink-0">
          {icon !== undefined ? icon : <DefaultAlertIcon variant={variant} />}
        </span>

        <div className="min-w-0 flex-1 space-y-0.5">
          {title && <p className="font-semibold leading-snug">{title}</p>}
          {description && <p className="text-sm opacity-90">{description}</p>}
          {children}
        </div>

        {(dismissible || onDismiss) && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss alert"
            className="shrink-0 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring cursor-pointer"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  },
);

Alert.displayName = 'Alert';
