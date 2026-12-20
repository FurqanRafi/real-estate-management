'use client';

import { useState, type ReactNode } from 'react';
import { GripVertical } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface KanbanItem {
  id: string;
  title: string;
  column: string;
}

export interface KanbanBoardProps<T extends KanbanItem> {
  columns: readonly { id: string; label: string }[];
  items: readonly T[];
  onMove: (item: T, columnId: string) => void;
  renderItem?: (item: T) => ReactNode;
  className?: string;
}

export function KanbanBoard<T extends KanbanItem>({
  columns,
  items,
  onMove,
  renderItem,
  className,
}: KanbanBoardProps<T>) {
  const [dragged, setDragged] = useState<T | null>(null);
  return (
    <div
      className={cn('grid gap-4', className)}
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 13rem), 1fr))' }}
    >
      {columns.map((c) => {
        const group = items.filter((i) => i.column === c.id);
        return (
          <section
            key={c.id}
            className={cn(
              'ui-well min-w-0 space-y-3 rounded-2xl p-3',
              dragged && dragged.column !== c.id && 'ring-1 ring-ui-secondary/40',
            )}
            onDragOver={(e) => {
              if (dragged) e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragged && dragged.column !== c.id) onMove(dragged, c.id);
              setDragged(null);
            }}
          >
            <h4 className="flex justify-between text-sm font-semibold">
              {c.label}
              <span className="text-ui-muted">{group.length}</span>
            </h4>
            {group.map((item) => (
              <article
                key={item.id}
                className="ui-raised cursor-grab rounded-xl p-3 text-sm"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', item.id);
                  setDragged(item);
                }}
                onDragEnd={() => setDragged(null)}
              >
                {renderItem?.(item) ?? item.title}
                <div className="mt-3 flex items-center justify-between text-xs text-ui-muted">
                  <GripVertical size={15} />
                  <select
                    className="max-w-full"
                    aria-label={'Move ' + item.title}
                    value={item.column}
                    onChange={(e) => onMove(item, e.target.value)}
                  >
                    {columns.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.label}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
            {!group.length && <p className="py-5 text-center text-xs text-ui-muted">Drop cards here</p>}
          </section>
        );
      })}
    </div>
  );
}
