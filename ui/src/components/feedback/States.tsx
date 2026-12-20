'use client';

import { CircleAlert, RotateCw } from 'lucide-react';
import { Button } from '../primitives/Button';
import { Spinner } from './Spinner';
import { cn } from '../../utils/cn';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center gap-2 p-6 text-center text-sm', className)}
    >
      <CircleAlert className="text-ui-danger" />
      <strong>{title}</strong>
      {message && <p className="text-ui-muted">{message}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} leftIcon={<RotateCw size={14} />}>
          Retry
        </Button>
      )}
    </div>
  );
}

export interface PageLoaderProps {
  label?: string;
  fullscreen?: boolean;
  className?: string;
}

export function PageLoader({ label = 'Loading…', fullscreen = true, className }: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-3 p-8 text-sm text-ui-muted',
        fullscreen && 'fixed inset-0 z-50 bg-ui-bg/95',
        className,
      )}
    >
      <Spinner size="lg" aria-hidden />
      {label}
    </div>
  );
}
