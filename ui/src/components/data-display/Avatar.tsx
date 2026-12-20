'use client';

import { forwardRef, useState, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { getInitials } from '../../utils/formatters';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
}

const SIZE_CLASSES: Record<AvatarSize, { box: string; text: string; dot: string }> = {
  xs: { box: 'h-6 w-6', text: 'text-[10px]', dot: 'h-1.5 w-1.5' },
  sm: { box: 'h-8 w-8', text: 'text-xs', dot: 'h-2 w-2' },
  md: { box: 'h-10 w-10', text: 'text-sm', dot: 'h-2.5 w-2.5' },
  lg: { box: 'h-12 w-12', text: 'text-base', dot: 'h-3 w-3' },
  xl: { box: 'h-16 w-16', text: 'text-lg', dot: 'h-3.5 w-3.5' },
};

const STATUS_CLASSES: Record<AvatarStatus, string> = {
  online: 'bg-ui-success',
  offline: 'bg-ui-muted',
  busy: 'bg-ui-danger',
  away: 'bg-ui-secondary',
};

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ src, alt, name = '', size = 'md', status, className, ...props }, ref) => {
    const [imgError, setImgError] = useState(false);
    const showImage = Boolean(src) && !imgError;
    const initials = getInitials(name || alt || '');

    return (
      <div
        ref={ref}
        className={cn('relative inline-flex shrink-0', SIZE_CLASSES[size].box, className)}
        {...props}
      >
        <div
          className={cn(
            'flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-ui-line font-semibold',
            !showImage && 'bg-ui-primary-gradient text-ui-primary-foreground',
            SIZE_CLASSES[size].text,
          )}
        >
          {showImage ? (
            <img
              src={src ?? undefined}
              alt={alt ?? name}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span aria-label={alt ?? name}>{initials}</span>
          )}
        </div>

        {status && (
          <span
            aria-label={`Status: ${status}`}
            className={cn(
              'absolute right-0 bottom-0 rounded-full ring-2 ring-ui-card',
              SIZE_CLASSES[size].dot,
              STATUS_CLASSES[status],
            )}
          />
        )}
      </div>
    );
  },
);

Avatar.displayName = 'Avatar';
