'use client';

import { useState, type ReactNode } from 'react';
import { ChevronRight, Folder, File } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  children?: readonly TreeNode[];
}
export interface TreeViewProps {
  nodes: readonly TreeNode[];
  selected?: string;
  defaultExpanded?: readonly string[];
  onSelect?: (node: TreeNode) => void;
  label?: string;
  className?: string;
}

export function TreeView({
  nodes,
  selected,
  defaultExpanded = [],
  onSelect,
  label = 'Hierarchy',
  className,
}: TreeViewProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [active, setActive] = useState<string>();
  function render(items: readonly TreeNode[]): ReactNode {
    return (
      <ul>
        {items.map((node) => {
          const open = expanded.includes(node.id);
          const folder = !!node.children?.length;
          const toggle = () =>
            setExpanded((prev) => (open ? prev.filter((k) => k !== node.id) : [...prev, node.id]));
          return (
            <li key={node.id}>
              <div
                className={cn(
                  'flex items-center rounded-lg text-sm hover:bg-ui-secondary/5',
                  (selected ?? active) === node.id && 'bg-ui-secondary/10 text-ui-secondary-hover',
                )}
              >
                {folder ? (
                  <button
                    type="button"
                    className="p-1"
                    aria-expanded={open}
                    aria-label={'Toggle ' + node.label}
                    onClick={toggle}
                  >
                    <ChevronRight
                      size={15}
                      className={cn('transition-transform', open && 'rotate-90')}
                    />
                  </button>
                ) : (
                  <span className="w-6" />
                )}
                <button
                  type="button"
                  className="flex flex-1 items-center gap-2 py-2 text-left"
                  aria-pressed={(selected ?? active) === node.id}
                  onClick={() => {
                    setActive(node.id);
                    onSelect?.(node);
                    if (folder) toggle();
                  }}
                >
                  {node.icon ?? (folder ? <Folder size={15} /> : <File size={15} />)}
                  {node.label}
                </button>
              </div>
              {open && node.children && (
                <div className="ml-3 border-l border-ui-line pl-2">{render(node.children)}</div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <div role="group" aria-label={label} className={className}>
      {render(nodes)}
    </div>
  );
}
