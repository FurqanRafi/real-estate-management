'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type TypographyVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'subtitle'
  | 'body'
  | 'body-sm'
  | 'caption'
  | 'overline';

export type TypographyTone = 'default' | 'muted' | 'primary' | 'secondary' | 'danger' | 'success';

type TypographyTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div' | 'label';

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  tone?: TypographyTone;
  as?: TypographyTag;
  truncate?: boolean;
}

const DEFAULT_TAG: Record<TypographyVariant, TypographyTag> = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  subtitle: 'p',
  body: 'p',
  'body-sm': 'p',
  caption: 'span',
  overline: 'span',
};

const VARIANT_CLASSES: Record<TypographyVariant, string> = {
  h1: 'text-3xl font-bold tracking-tight leading-tight',
  h2: 'text-2xl font-semibold tracking-tight leading-snug',
  h3: 'text-xl font-semibold tracking-tight leading-snug',
  h4: 'text-base font-semibold leading-snug',
  subtitle: 'text-base font-medium leading-relaxed',
  body: 'text-sm leading-relaxed',
  'body-sm': 'text-xs leading-relaxed',
  caption: 'text-xs leading-normal',
  overline: 'text-[11px] font-semibold uppercase tracking-wider',
};

const TONE_CLASSES: Record<TypographyTone, string> = {
  default: 'text-ui-text',
  muted: 'text-ui-muted',
  primary: 'text-ui-primary',
  secondary: 'text-ui-secondary',
  danger: 'text-ui-danger',
  success: 'text-ui-success',
};

export const Typography = forwardRef<HTMLElement, TypographyProps>(
  ({ variant = 'body', tone = 'default', as, truncate = false, className, ...props }, ref) => {
    const Component = as ?? DEFAULT_TAG[variant];

    return (
      <Component
        ref={ref as never}
        className={cn(
          VARIANT_CLASSES[variant],
          TONE_CLASSES[tone],
          truncate && 'truncate',
          className,
        )}
        {...props}
      />
    );
  },
);

Typography.displayName = 'Typography';
