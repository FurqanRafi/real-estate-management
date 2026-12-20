'use client';

import { useState, type ReactNode } from 'react';
import { Bookmark, Columns3, Pencil, X } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button } from '../primitives/Button';
import { Input } from '../forms/Input';
import { Checkbox } from '../forms/Checkbox';
import { Popover } from '../navigation/Popover';

export interface ViewToggleProps<T extends string> {
  options: readonly { id: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (id: T) => void;
  label?: string;
  className?: string;
}

export function ViewToggle<T extends string>({
  options,
  value,
  onChange,
  label = 'View',
  className,
}: ViewToggleProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('ui-well inline-flex flex-wrap gap-1 rounded-xl p-1', className)}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium',
            value === o.id ? 'ui-raised text-ui-secondary-hover' : 'text-ui-muted hover:text-ui-text',
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export interface BulkActionBarProps {
  count: number;
  children: ReactNode;
  onClear: () => void;
  className?: string;
}

export function BulkActionBar({ count, children, onClear, className }: BulkActionBarProps) {
  if (count < 1) return null;
  return (
    <div
      role="group"
      aria-label="Bulk actions"
      className={cn(
        'flex flex-wrap items-center gap-3 rounded-xl bg-ui-secondary/10 px-3 py-2 text-sm',
        className,
      )}
    >
      <span className="mr-auto font-medium" aria-live="polite">
        {count} selected
      </span>
      {children}
      <button type="button" className="p-1" aria-label="Clear selection" onClick={onClear}>
        <X size={16} />
      </button>
    </div>
  );
}

export interface ColumnVisibilityMenuProps {
  columns: readonly { id: string; label: string; locked?: boolean }[];
  visible: readonly string[];
  onChange: (visible: string[]) => void;
}

export function ColumnVisibilityMenu({ columns, visible, onChange }: ColumnVisibilityMenuProps) {
  return (
    <Popover
      label="Columns"
      trigger={
        <>
          <Columns3 size={15} />
          Columns
        </>
      }
    >
      <div className="grid gap-3 p-1">
        {columns.map((c) => (
          <Checkbox
            key={c.id}
            label={c.label}
            checked={visible.includes(c.id)}
            disabled={c.locked || (visible.length === 1 && visible.includes(c.id))}
            onChange={(e) =>
              onChange(e.target.checked ? [...visible, c.id] : visible.filter((v) => v !== c.id))
            }
          />
        ))}
      </div>
    </Popover>
  );
}

export interface SavedFilter<T> {
  name: string;
  value: T;
}
export interface SavedFiltersProps<T> {
  filters: readonly SavedFilter<T>[];
  current: T;
  onChange: (next: SavedFilter<T>[]) => void;
  onApply: (value: T) => void;
}

export function SavedFilters<T>({ filters, current, onChange, onApply }: SavedFiltersProps<T>) {
  const [name, setName] = useState('');
  const trimmed = name.trim();
  return (
    <Popover
      label="Saved filters"
      trigger={
        <>
          <Bookmark size={15} />
          Saved filters
        </>
      }
    >
      {(close) => (
        <div className="grid gap-2">
          {filters.map((item, i) => (
            <div key={item.name} className="flex items-center justify-between gap-1">
              <button
                type="button"
                className="flex-1 truncate rounded-lg p-2 text-left hover:bg-ui-secondary/10"
                onClick={() => {
                  onApply(item.value);
                  close();
                }}
              >
                {item.name}
              </button>
              <button
                type="button"
                className="p-1"
                aria-label={'Delete ' + item.name}
                onClick={() => onChange(filters.filter((_, j) => i !== j))}
              >
                <X size={15} />
              </button>
            </div>
          ))}
          <Input
            label="Filter name"
            value={name}
            maxLength={50}
            onChange={(e) => setName(e.target.value)}
          />
          <Button
            size="sm"
            disabled={!trimmed || filters.some((f) => f.name === trimmed)}
            onClick={() => {
              onChange([...filters, { name: trimmed, value: current }]);
              setName('');
              close();
            }}
          >
            Save current filter
          </Button>
        </div>
      )}
    </Popover>
  );
}

export interface EditableCellProps {
  label: string;
  value: string;
  onSave: (next: string) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function EditableCell({
  label,
  value,
  onSave,
  disabled,
  required,
  className,
}: EditableCellProps) {
  const [draft, setDraft] = useState<string | null>(null);
  if (draft === null)
    return (
      <button
        type="button"
        aria-label={'Edit ' + label + ' ' + value}
        className={cn('group flex items-center gap-2 text-left hover:text-ui-secondary', className)}
        disabled={disabled}
        onClick={() => setDraft(value)}
      >
        {value || '—'}
        {!disabled && <Pencil size={12} className="text-ui-muted" />}
      </button>
    );

  return (
    <input
      autoFocus
      onFocus={(e) => e.target.select()}
      aria-label={label}
      value={draft}
      className={cn('ui-well w-full min-w-24 rounded-lg px-2 py-1', className)}
      onChange={(e) => setDraft(e.target.value)}
      required={required}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setDraft(null);
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onBlur={() => {
        if ((!required || draft.trim()) && value !== draft.trim()) onSave(draft.trim());
        setDraft(null);
      }}
    />
  );
}
