'use client';

import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { AlertCircleIcon, CheckIcon } from '../icons/Icons';

export interface StepItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  optional?: boolean;
  error?: boolean;
}

export interface StepperProps {
  steps: readonly StepItem[];
  /** Zero-based active step index */
  activeStep: number;
  onStepClick?: (index: number) => void;
  orientation?: 'horizontal' | 'vertical';
  /** Allow clicking completed/previous steps (default: true when onStepClick is provided) */
  allowStepClick?: boolean;
  className?: string;
}

export function Stepper({
  steps,
  activeStep,
  onStepClick,
  orientation = 'horizontal',
  allowStepClick = true,
  className,
}: StepperProps) {
  const isVertical = orientation === 'vertical';

  return (
    <nav aria-label="Progress steps" className={cn('w-full', className)}>
      <ol
        className={cn(
          'flex',
          isVertical ? 'flex-col' : 'w-full items-start overflow-x-auto pb-1',
        )}
      >
        {steps.map((step, index) => {
          const isCompleted = index < activeStep;
          const isCurrent = index === activeStep;
          const isLast = index === steps.length - 1;
          const canClick = Boolean(onStepClick) && allowStepClick && index <= activeStep;

          const circle = (
            <span
              className={cn(
                'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-all',
                step.error
                  ? 'border-ui-danger bg-ui-danger text-white'
                  : isCompleted
                    ? 'border-ui-primary bg-ui-primary text-ui-primary-foreground'
                    : isCurrent
                      ? 'border-ui-secondary bg-ui-secondary text-ui-secondary-foreground ring-4 ring-ui-secondary/20'
                      : 'border-ui-line bg-ui-card text-ui-muted',
              )}
            >
              {step.error ? (
                <AlertCircleIcon className="h-4 w-4" />
              ) : isCompleted ? (
                <CheckIcon className="h-4 w-4" />
              ) : (
                index + 1
              )}
            </span>
          );

          if (isVertical) {
            return (
              <li key={step.id} className="relative flex gap-3.5 pb-6 last:pb-0">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute left-4 top-8 bottom-0 w-0.5 -translate-x-1/2',
                      isCompleted ? 'bg-ui-primary' : 'bg-ui-line',
                    )}
                  />
                )}
                <button
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && onStepClick?.(index)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'flex items-start gap-3.5 text-left',
                    canClick ? 'cursor-pointer' : 'cursor-default',
                  )}
                >
                  {circle}
                  <div className="pt-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'text-sm font-semibold',
                          isCurrent || isCompleted ? 'text-ui-text' : 'text-ui-muted',
                        )}
                      >
                        {step.title}
                      </span>
                      {step.optional && (
                        <span className="text-[11px] text-ui-muted">(Optional)</span>
                      )}
                    </div>
                    {step.description && (
                      <p className="mt-0.5 text-xs text-ui-muted">{step.description}</p>
                    )}
                  </div>
                </button>
              </li>
            );
          }

          return (
            <li
              key={step.id}
              className={cn('relative flex min-w-32 flex-1 flex-col items-center text-center')}
            >
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-1/2 top-4 h-0.5 w-full',
                    isCompleted ? 'bg-ui-primary' : 'bg-ui-line',
                  )}
                />
              )}
              <button
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onStepClick?.(index)}
                aria-current={isCurrent ? 'step' : undefined}
                className={cn(
                  'flex flex-col items-center px-2',
                  canClick ? 'cursor-pointer' : 'cursor-default',
                )}
              >
                {circle}
                <span
                  className={cn(
                    'mt-2 text-xs font-semibold',
                    isCurrent || isCompleted ? 'text-ui-text' : 'text-ui-muted',
                  )}
                >
                  {step.title}
                </span>
                {step.description && (
                  <span className="mt-0.5 text-[11px] text-ui-muted">{step.description}</span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
