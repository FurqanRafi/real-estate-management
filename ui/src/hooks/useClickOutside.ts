'use client';

import { useEffect, type RefObject } from 'react';

/**
 * Invokes `handler` when a pointerdown or focus event occurs outside the referenced element(s).
 */
export function useClickOutside<T extends HTMLElement>(
  ref: RefObject<T | null> | ReadonlyArray<RefObject<HTMLElement | null>>,
  handler: (event: MouseEvent | TouchEvent) => void,
  enabled = true,
): void {
  useEffect(() => {
    if (!enabled) return;

    const refs = Array.isArray(ref) ? ref : [ref];

    const listener = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;

      const isInside = refs.some((r) => {
        const el = r.current;
        return el !== null && el.contains(target);
      });

      if (!isInside) {
        handler(event);
      }
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler, enabled]);
}
