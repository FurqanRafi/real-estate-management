'use client';

import { useEffect, useEffectEvent, type RefObject } from 'react';

const traps: HTMLElement[] = [];
let scrollLocks = 0;
let previousOverflow = '';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[contenteditable=true]',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Traps Tab/Shift+Tab keyboard focus inside `containerRef` while `active` is true,
 * and restores focus to the previously focused element on cleanup.
 */
export function useFocusTrap<T extends HTMLElement>(
  containerRef: RefObject<T | null>,
  active: boolean,
  dialog?: { onClose: () => void; closeOnEscape: boolean },
): void {
  const lockScroll = Boolean(dialog);
  const escape = useEffectEvent((event: KeyboardEvent) => {
    if (!dialog?.closeOnEscape || event.isComposing) return;
    event.preventDefault();
    dialog.onClose();
  });

  useEffect(() => {
    if (!active) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const container = containerRef.current;
    if (!container) return;
    traps.push(container);
    if (lockScroll && scrollLocks++ === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }

    const getFocusable = (): HTMLElement[] => {
      return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null || el.getClientRects().length > 0,
      );
    };

    const focusables = getFocusable();
    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      container?.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || traps.at(-1) !== container) return;
      if (event.key === 'Escape') return escape(event);
      if (event.key !== 'Tab') return;
      const elements = getFocusable();
      if (elements.length === 0) {
        event.preventDefault();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      const current = document.activeElement;

      if (event.shiftKey) {
        if (current === first || !container?.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || !container?.contains(current)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      const wasTop = traps.at(-1) === container;
      traps.splice(traps.lastIndexOf(container), 1);
      if (lockScroll && --scrollLocks === 0) document.body.style.overflow = previousOverflow;
      if (wasTop && previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [containerRef, active, lockScroll]);
}
