'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoCircleIcon,
} from '../icons/Icons';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';
export type ToastPosition =
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left';

export interface ToastOptions {
  id?: string;
  variant?: ToastVariant;
  title: string;
  description?: string;
  /** Auto-dismiss duration in ms. Pass 0 to persist until manually dismissed. */
  duration?: number;
}

export interface ToastItem extends Required<Pick<ToastOptions, 'id' | 'variant' | 'title' | 'duration'>> {
  description?: string;
}

export interface ToastContextValue {
  toasts: readonly ToastItem[];
  toast: (options: ToastOptions) => string;
  success: (title: string, description?: string, duration?: number) => string;
  error: (title: string, description?: string, duration?: number) => string;
  warning: (title: string, description?: string, duration?: number) => string;
  info: (title: string, description?: string, duration?: number) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const POSITION_CLASSES: Record<ToastPosition, string> = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
};

const VARIANT_ACCENT: Record<ToastVariant, { border: string; icon: string; bar: string }> = {
  success: {
    border: 'border-ui-success-border',
    icon: 'text-ui-success',
    bar: 'bg-ui-success',
  },
  error: {
    border: 'border-ui-danger-border',
    icon: 'text-ui-danger',
    bar: 'bg-ui-danger',
  },
  warning: {
    border: 'border-ui-warning-border',
    icon: 'text-ui-warning',
    bar: 'bg-ui-warning',
  },
  info: {
    border: 'border-ui-info-border',
    icon: 'text-ui-info',
    bar: 'bg-ui-info',
  },
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  const cls = cn('h-5 w-5 shrink-0', VARIANT_ACCENT[variant].icon);
  switch (variant) {
    case 'success':
      return <CheckCircleIcon className={cls} />;
    case 'error':
      return <AlertCircleIcon className={cls} />;
    case 'warning':
      return <AlertTriangleIcon className={cls} />;
    default:
      return <InfoCircleIcon className={cls} />;
  }
}

interface ToastCardProps {
  item: ToastItem;
  onDismiss: (id: string) => void;
}

function ToastCard({ item, onDismiss }: ToastCardProps) {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(item.duration);
  const startedAtRef = useRef<number>(0);

  useEffect(() => {
    if (item.duration <= 0 || paused) return;

    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      onDismiss(item.id);
    }, remainingRef.current);

    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [item.duration, item.id, onDismiss, paused]);

  const accent = VARIANT_ACCENT[item.variant];

  return (
    <div
      role={item.variant === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(
        'pointer-events-auto relative w-88 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border bg-ui-card p-4 text-ui-text shadow-lg',
        'animate-[ui-scale-in_160ms_ease-out]',
        accent.border,
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5">
          <ToastIcon variant={item.variant} />
        </span>
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="text-sm font-semibold text-ui-text">{item.title}</p>
          {item.description && (
            <p className="text-xs leading-relaxed text-ui-muted">{item.description}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          aria-label="Dismiss notification"
          className="shrink-0 rounded-md p-1 text-ui-muted transition-colors hover:bg-ui-surface-subtle hover:text-ui-text cursor-pointer"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {item.duration > 0 && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-ui-line/40">
          <div
            className={cn('h-full origin-left', accent.bar)}
            style={{
              animationName: 'ui-toast-shrink',
              animationDuration: `${item.duration}ms`,
              animationTimingFunction: 'linear',
              animationFillMode: 'forwards',
              animationPlayState: paused ? 'paused' : 'running',
            }}
          />
        </div>
      )}
    </div>
  );
}

export interface ToastProviderProps {
  position?: ToastPosition;
  defaultDuration?: number;
  maxToasts?: number;
  children: ReactNode;
}

export function ToastProvider({
  position = 'top-right',
  defaultDuration = 4500,
  maxToasts = 5,
  children,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counterRef = useRef(0);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  const toast = useCallback(
    (options: ToastOptions): string => {
      counterRef.current += 1;
      const id = options.id ?? `ui-toast-${Date.now()}-${counterRef.current}`;
      const next: ToastItem = {
        id,
        variant: options.variant ?? 'info',
        title: options.title,
        description: options.description,
        duration: options.duration ?? defaultDuration,
      };
      setToasts((prev) => [...prev.slice(-(maxToasts - 1)), next]);
      return id;
    },
    [defaultDuration, maxToasts],
  );

  const success = useCallback(
    (title: string, description?: string, duration?: number) =>
      toast({ variant: 'success', title, description, duration }),
    [toast],
  );

  const error = useCallback(
    (title: string, description?: string, duration?: number) =>
      toast({ variant: 'error', title, description, duration }),
    [toast],
  );

  const warning = useCallback(
    (title: string, description?: string, duration?: number) =>
      toast({ variant: 'warning', title, description, duration }),
    [toast],
  );

  const info = useCallback(
    (title: string, description?: string, duration?: number) =>
      toast({ variant: 'info', title, description, duration }),
    [toast],
  );

  const value = useMemo<ToastContextValue>(
    () => ({ toasts, toast, success, error, warning, info, dismiss, dismissAll }),
    [toasts, toast, success, error, warning, info, dismiss, dismissAll],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.length > 0 && typeof document !== 'undefined' &&
        createPortal(
          <div
            aria-live="polite"
            aria-label="Notifications"
            className={cn(
              'pointer-events-none fixed z-[60] flex flex-col gap-2.5',
              POSITION_CLASSES[position],
            )}
          >
            {toasts.map((item) => (
              <ToastCard key={item.id} item={item} onDismiss={dismiss} />
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast() must be used inside a <ToastProvider>.');
  }
  return ctx;
}
