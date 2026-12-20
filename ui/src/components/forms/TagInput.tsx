'use client';

import { useId, useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface TagInputProps {
  label?: string;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (tags: string[]) => void;
  maxTags?: number;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export function TagInput({
  label = 'Tags',
  value,
  defaultValue = [],
  onChange,
  maxTags,
  disabled,
  placeholder = 'Add tag…',
  className,
}: TagInputProps) {
  const [local, setLocal] = useState(defaultValue);
  const [draft, setDraft] = useState('');
  const inputId = useId();
  const tags = value ?? local;
  function commit(next: string[]) {
    setLocal(next);
    onChange?.(next);
  }
  function add(text: string) {
    const next = [...tags];
    for (const raw of text.split(/[,\n]/)) {
      const tag = raw.trim();
      if (tag && !next.includes(tag) && next.length < (maxTags ?? Infinity)) next.push(tag);
    }
    if (next.length > tags.length) commit(next);
    setDraft('');
  }
  return (
    <div className={cn('grid gap-1.5 text-sm', className)}>
      <label htmlFor={inputId} className="font-medium">
        {label}
      </label>
      <div className="ui-well flex min-h-11 flex-wrap items-center gap-2 rounded-xl p-2 focus-within:ring-2 focus-within:ring-ui-ring">
        {tags.map((t, i) => (
          <span
            key={t}
            className="inline-flex items-center gap-1 rounded-lg bg-ui-secondary/10 px-2 py-1 text-xs text-ui-secondary-hover"
          >
            {t}
            <button
              type="button"
              disabled={disabled}
              aria-label={'Remove ' + t}
              onClick={() => commit(tags.filter((_, j) => i !== j))}
            >
              <X size={13} />
            </button>
          </span>
        ))}
        <input
          id={inputId}
          value={draft}
          disabled={disabled}
          placeholder={placeholder}
          className="w-23 min-w-0 flex-1 px-1 text-sm outline-none"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => add(draft)}
          onPaste={(e) => {
            e.preventDefault();
            add(draft + e.clipboardData.getData('text'));
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add(draft);
            }
            if (e.key === 'Backspace' && !draft && tags.length) commit(tags.slice(0, -1));
          }}
        />
      </div>
    </div>
  );
}
