'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import { CornerDownLeft, Search } from 'lucide-react';
import { Modal } from '../feedback/Modal';
import { cn } from '../../utils/cn';

export interface CommandItem {
  id: string;
  label: string;
  keywords?: string;
  icon?: ReactNode;
  group?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: readonly CommandItem[];
  title?: string;
  shortcut?: boolean;
  placeholder?: string;
}

export function CommandPalette({
  open,
  onOpenChange,
  items,
  title = 'Quick search',
  shortcut = true,
  placeholder = 'Search commands…',
}: CommandPaletteProps) {
  useEffect(() => {
    if (!shortcut) return;
    function toggle(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key?.toLowerCase() !== 'k' || event.repeat) return;
      if (!open && document.querySelector('[aria-modal="true"]')) return;
      event.preventDefault();
      onOpenChange(!open);
    }
    window.addEventListener('keydown', toggle);
    return () => window.removeEventListener('keydown', toggle);
  }, [open, shortcut, onOpenChange]);

  return (
    <Modal open={open} title={title} showCloseButton={false} onClose={() => onOpenChange(false)}>
      <Results
        items={items}
        placeholder={placeholder}
        onSelect={(item) => {
          onOpenChange(false);
          item.onSelect();
        }}
      />
    </Modal>
  );
}

function Results({
  items,
  placeholder,
  onSelect,
}: {
  items: readonly CommandItem[];
  placeholder: string;
  onSelect: (item: CommandItem) => void;
}) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const id = useId();
  const matches = items.filter((i) =>
    [i.label, i.keywords, i.group].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  const active = Math.min(matches.length - 1, index);
  const activeId = id + '-' + active;

  useEffect(() => {
    document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  return (
    <>
      <div className="ui-well flex items-center gap-2 rounded-xl px-3">
        <Search size={16} />
        <input
          type="search"
          className="h-11 min-w-0 flex-1 text-sm outline-none"
          role="combobox"
          value={query}
          aria-expanded
          aria-controls={id}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? activeId : undefined}
          aria-label={placeholder}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setIndex(0);
          }}
          onKeyDown={(e) => {
            if (!matches.length) return;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              setIndex((active + (e.key === 'ArrowUp' ? -1 : 1) + matches.length) % matches.length);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              onSelect(matches[active]);
            }
          }}
        />
        <kbd className="text-xs text-ui-muted">Esc</kbd>
      </div>
      <div id={id} role="listbox" aria-label="Results" className="mt-3 max-h-[45dvh] overflow-y-auto">
        {matches.map((item, i) => (
          <button
            type="button"
            role="option"
            aria-selected={i === active}
            tabIndex={-1}
            key={item.id}
            id={id + '-' + i}
            onClick={() => onSelect(item)}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-ui-secondary/5',
              i === active && 'bg-ui-secondary/10 text-ui-secondary-hover',
            )}
          >
            {item.icon}
            <span className="flex-1">{item.label}</span>
            <small className="text-ui-muted">{item.group}</small>
            {i === active && <CornerDownLeft size={14} />}
          </button>
        ))}
      </div>
      {!matches.length && (
        <p role="status" className="p-4 text-center text-sm text-ui-muted">
          No matches found
        </p>
      )}
    </>
  );
}
