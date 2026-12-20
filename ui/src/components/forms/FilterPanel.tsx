'use client';

import { useMemo, useState } from 'react';
import { cn } from '../../utils/cn';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../data-display/Badge';
import { Button } from '../primitives/Button';
import { DatePicker } from './DatePicker';
import { Input } from './Input';
import { MultiSelect } from './MultiSelect';
import { Select, type SelectOption } from './Select';
import { Switch } from './Switch';
import { ChevronDownIcon } from '../icons/Icons';

export type FilterFieldType = 'text' | 'select' | 'multiselect' | 'date' | 'boolean';

export interface FilterFieldConfig {
  id: string;
  label: string;
  type: FilterFieldType;
  placeholder?: string;
  options?: readonly SelectOption[];
}

export type FilterValue = string | string[] | Date | boolean | null | undefined;
export type FilterValues = Record<string, FilterValue>;

export interface FilterPanelProps {
  fields: readonly FilterFieldConfig[];
  values?: FilterValues;
  defaultValues?: FilterValues;
  onChange?: (values: FilterValues) => void;
  onApply?: (values: FilterValues) => void;
  onReset?: () => void;
  title?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  columns?: 2 | 3 | 4;
  className?: string;
}

const GRID_COLS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

function isNonEmptyFilter(val: FilterValue): boolean {
  if (val === null || val === undefined || val === '' || val === false) return false;
  if (Array.isArray(val)) return val.length > 0;
  return true;
}

export function FilterPanel({
  fields,
  values: controlledValues,
  defaultValues = {},
  onChange,
  onApply,
  onReset,
  title = 'Filters',
  collapsible = true,
  defaultCollapsed = false,
  columns = 3,
  className,
}: FilterPanelProps) {
  const [internalValues, setInternalValues] = useState<FilterValues>(defaultValues);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  const currentValues = controlledValues ?? internalValues;

  const updateField = (id: string, nextValue: FilterValue) => {
    const next: FilterValues = { ...currentValues, [id]: nextValue };
    if (!isNonEmptyFilter(nextValue)) {
      delete next[id];
    }
    if (controlledValues === undefined) setInternalValues(next);
    onChange?.(next);
  };

  const handleReset = () => {
    if (controlledValues === undefined) setInternalValues({});
    onChange?.({});
    onReset?.();
  };

  const activeChips = useMemo(() => {
    const chips: { id: string; label: string; display: string }[] = [];
    for (const field of fields) {
      const val = currentValues[field.id];
      if (!isNonEmptyFilter(val)) continue;

      let display = '';
      if (val instanceof Date) {
        display = formatDate(val);
      } else if (Array.isArray(val)) {
        const labels = val.map(
          (v) => field.options?.find((o) => o.value === v)?.label ?? v,
        );
        display = labels.join(', ');
      } else if (typeof val === 'boolean') {
        display = 'Yes';
      } else if (typeof val === 'string') {
        display = field.options?.find((o) => o.value === val)?.label ?? val;
      }

      chips.push({ id: field.id, label: field.label, display });
    }
    return chips;
  }, [fields, currentValues]);

  return (
    <section
      aria-label={title}
      className={cn('ui-raised min-w-0 rounded-2xl', className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ui-line px-4 py-3">
        <div className="flex items-center gap-2">
          {collapsible ? (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-expanded={!collapsed}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-ui-text hover:text-ui-primary cursor-pointer"
            >
              <ChevronDownIcon
                className={cn('h-4 w-4 text-ui-muted transition-transform', collapsed && '-rotate-90')}
              />
              <span>{title}</span>
            </button>
          ) : (
            <span className="text-sm font-semibold text-ui-text">{title}</span>
          )}

          {activeChips.length > 0 && (
            <Badge variant="default" size="sm">
              {activeChips.length} active
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeChips.length > 0 && (
            <Button size="sm" variant="ghost" onClick={handleReset}>
              Reset all
            </Button>
          )}
          {onApply && (
            <Button size="sm" variant="primary" onClick={() => onApply(currentValues)}>
              Apply Filters
            </Button>
          )}
        </div>
      </div>

      {!collapsed && (
        <div className={cn('grid grid-cols-1 gap-4 p-4', GRID_COLS[columns])}>
          {fields.map((field) => {
            const val = currentValues[field.id];
            switch (field.type) {
              case 'text':
                return (
                  <Input
                    key={field.id}
                    label={field.label}
                    placeholder={field.placeholder ?? `Filter by ${field.label.toLowerCase()}…`}
                    value={typeof val === 'string' ? val : ''}
                    onChange={(e) => updateField(field.id, e.target.value)}
                  />
                );
              case 'select':
                return (
                  <Select
                    key={field.id}
                    label={field.label}
                    placeholder={field.placeholder ?? `Any ${field.label.toLowerCase()}`}
                    options={field.options ?? []}
                    value={typeof val === 'string' ? val : null}
                    onChange={(next) => updateField(field.id, next)}
                  />
                );
              case 'multiselect':
                return (
                  <MultiSelect
                    key={field.id}
                    label={field.label}
                    placeholder={field.placeholder ?? `Select ${field.label.toLowerCase()}…`}
                    options={field.options ?? []}
                    value={Array.isArray(val) ? val : []}
                    maxVisibleTags={2}
                    onChange={(next) => updateField(field.id, next)}
                  />
                );
              case 'date':
                return (
                  <DatePicker
                    key={field.id}
                    label={field.label}
                    placeholder={field.placeholder ?? 'Pick a date'}
                    value={val instanceof Date ? val : null}
                    onChange={(next) => updateField(field.id, next)}
                  />
                );
              case 'boolean':
                return (
                  <div key={field.id} className="flex items-end pb-2">
                    <Switch
                      label={field.label}
                      checked={Boolean(val)}
                      onCheckedChange={(checked) => updateField(field.id, checked)}
                    />
                  </div>
                );
            }
          })}
        </div>
      )}

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-ui-line bg-ui-surface-subtle/60 px-4 py-2.5">
          {activeChips.map((chip) => (
            <Badge
              key={chip.id}
              variant="default"
              size="sm"
              onClose={() => updateField(chip.id, null)}
            >
              <span className="text-ui-muted">{chip.label}:</span> {chip.display}
            </Badge>
          ))}
        </div>
      )}
    </section>
  );
}
