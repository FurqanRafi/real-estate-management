'use client';

import {
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';
import { useDebounce } from '../../hooks/useDebounce';
import { Checkbox } from '../forms/Checkbox';
import { Pagination } from '../navigation/Pagination';
import { Skeleton } from '../feedback/Skeleton';
import { EmptyState } from './EmptyState';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
  SearchIcon,
  SortArrowsIcon,
} from '../icons/Icons';

export type SortDirection = 'asc' | 'desc';

export interface SortDescriptor {
  columnId: string;
  direction: SortDirection;
}

export interface DataTableColumn<TData> {
  id: string;
  header: ReactNode;
  accessorKey?: keyof TData;
  accessorFn?: (row: TData) => unknown;
  cell?: (row: TData, rowIndex: number) => ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  filterPlaceholder?: string;
  align?: 'left' | 'center' | 'right';
  width?: string | number;
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableProps<TData> {
  data: readonly TData[];
  columns: readonly DataTableColumn<TData>[];
  /** Unique row key extractor (defaults to `row.id` if present, otherwise row index) */
  getRowId?: (row: TData, index: number) => string;

  /** Global search */
  searchable?: boolean;
  searchPlaceholder?: string;
  globalFilter?: string;
  onGlobalFilterChange?: (value: string) => void;

  /** Column-specific filters */
  columnFilters?: Record<string, string>;
  onColumnFiltersChange?: (filters: Record<string, string>) => void;

  /** Multi-column sorting */
  sorting?: readonly SortDescriptor[];
  defaultSorting?: readonly SortDescriptor[];
  onSortingChange?: (sorting: SortDescriptor[]) => void;

  /** Pagination (client-side by default; pass manualPagination + totalCount for server-side) */
  paginated?: boolean;
  page?: number;
  defaultPage?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: readonly number[];
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;

  /** Server-side / controlled flags */
  manualPagination?: boolean;
  manualSorting?: boolean;
  manualFiltering?: boolean;

  /** Row selection */
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedRowKeys?: readonly string[];
  defaultSelectedRowKeys?: readonly string[];
  onSelectionChange?: (selectedKeys: string[], selectedRows: TData[]) => void;

  /** Loading & empty states */
  isLoading?: boolean;
  skeletonRows?: number;
  emptyState?: ReactNode;

  /** Toolbar slot (e.g. "Add User" button or bulk actions) */
  toolbarActions?: ReactNode;
  onRowClick?: (row: TData) => void;
  className?: string;
}

function getRawCellValue<TData>(row: TData, column: DataTableColumn<TData>): unknown {
  if (column.accessorFn) return column.accessorFn(row);
  if (column.accessorKey !== undefined) return row[column.accessorKey];
  return undefined;
}

function defaultRowKey<TData>(row: TData, index: number): string {
  if (row && typeof row === 'object' && 'id' in row) {
    const idVal = (row as { id?: unknown }).id;
    if (typeof idVal === 'string' || typeof idVal === 'number') {
      return String(idVal);
    }
  }
  return String(index);
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  if (typeof a === 'boolean' && typeof b === 'boolean') {
    return Number(a) - Number(b);
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

const ALIGN_CLASSES = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
} as const;

export function DataTable<TData>({
  data,
  columns,
  getRowId = defaultRowKey,
  searchable = true,
  searchPlaceholder = 'Search records…',
  globalFilter: controlledGlobalFilter,
  onGlobalFilterChange,
  columnFilters: controlledColumnFilters,
  onColumnFiltersChange,
  sorting: controlledSorting,
  defaultSorting = [],
  onSortingChange,
  paginated = true,
  page: controlledPage,
  defaultPage = 1,
  pageSize: controlledPageSize,
  defaultPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  totalCount,
  onPageChange,
  onPageSizeChange,
  manualPagination = false,
  manualSorting = false,
  manualFiltering = false,
  selectionMode = 'none',
  selectedRowKeys: controlledSelectedKeys,
  defaultSelectedRowKeys = [],
  onSelectionChange,
  isLoading = false,
  skeletonRows = 5,
  emptyState,
  toolbarActions,
  onRowClick,
  className,
}: DataTableProps<TData>) {
  const [internalGlobalFilter, setInternalGlobalFilter] = useState('');
  const [internalColumnFilters, setInternalColumnFilters] = useState<Record<string, string>>({});
  const [internalSorting, setInternalSorting] = useState<SortDescriptor[]>(() => [...defaultSorting]);
  const [internalPage, setInternalPage] = useState(defaultPage);
  const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);
  const [internalSelectedKeys, setInternalSelectedKeys] = useState<string[]>(() => [
    ...defaultSelectedRowKeys,
  ]);

  const globalFilter = controlledGlobalFilter ?? internalGlobalFilter;
  const debouncedGlobalFilter = useDebounce(globalFilter, 200);
  const columnFilters = controlledColumnFilters ?? internalColumnFilters;
  const sorting = controlledSorting ?? internalSorting;
  const currentPage = controlledPage ?? internalPage;
  const currentPageSize = controlledPageSize ?? internalPageSize;
  const selectedKeys = controlledSelectedKeys ?? internalSelectedKeys;
  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);

  const hasFilterableColumns = useMemo(
    () => columns.some((col) => col.filterable),
    [columns],
  );

  const handleGlobalSearchChange = (value: string) => {
    if (controlledGlobalFilter === undefined) {
      setInternalGlobalFilter(value);
    }
    onGlobalFilterChange?.(value);
    if (controlledPage === undefined) setInternalPage(1);
    onPageChange?.(1);
  };

  const handleColumnFilterChange = (columnId: string, value: string) => {
    const next = { ...columnFilters, [columnId]: value };
    if (!value) delete next[columnId];
    if (controlledColumnFilters === undefined) {
      setInternalColumnFilters(next);
    }
    onColumnFiltersChange?.(next);
    if (controlledPage === undefined) setInternalPage(1);
    onPageChange?.(1);
  };

  const handleSortClick = (columnId: string, multi: boolean) => {
    const existing = sorting.find((s) => s.columnId === columnId);
    let nextSorting: SortDescriptor[];

    if (!existing) {
      const added: SortDescriptor = { columnId, direction: 'asc' };
      nextSorting = multi ? [...sorting, added] : [added];
    } else if (existing.direction === 'asc') {
      nextSorting = multi
        ? sorting.map((s) => (s.columnId === columnId ? { ...s, direction: 'desc' } : s))
        : [{ columnId, direction: 'desc' }];
    } else {
      nextSorting = multi ? sorting.filter((s) => s.columnId !== columnId) : [];
    }

    if (controlledSorting === undefined) {
      setInternalSorting(nextSorting);
    }
    onSortingChange?.(nextSorting);
  };

  // Client-side filtering
  const filteredRows = useMemo(() => {
    if (manualFiltering) return [...data];

    const search = debouncedGlobalFilter.trim().toLowerCase();
    const activeColFilters = Object.entries(columnFilters).filter(([, val]) => val.trim() !== '');

    if (!search && activeColFilters.length === 0) {
      return [...data];
    }

    return data.filter((row) => {
      if (search) {
        const matchesGlobal = columns.some((col) => {
          const raw = getRawCellValue(row, col);
          return raw !== undefined && raw !== null && String(raw).toLowerCase().includes(search);
        });
        if (!matchesGlobal) return false;
      }

      for (const [colId, filterText] of activeColFilters) {
        const col = columns.find((c) => c.id === colId);
        if (!col) continue;
        const raw = getRawCellValue(row, col);
        const text = raw === undefined || raw === null ? '' : String(raw).toLowerCase();
        if (!text.includes(filterText.trim().toLowerCase())) {
          return false;
        }
      }

      return true;
    });
  }, [data, columns, debouncedGlobalFilter, columnFilters, manualFiltering]);

  // Client-side multi-column sorting
  const sortedRows = useMemo(() => {
    if (manualSorting || sorting.length === 0) return filteredRows;

    const colMap = new Map(columns.map((c) => [c.id, c]));
    return [...filteredRows].sort((a, b) => {
      for (const descriptor of sorting) {
        const col = colMap.get(descriptor.columnId);
        if (!col) continue;
        const diff = compareValues(getRawCellValue(a, col), getRawCellValue(b, col));
        if (diff !== 0) {
          return descriptor.direction === 'asc' ? diff : -diff;
        }
      }
      return 0;
    });
  }, [filteredRows, columns, sorting, manualSorting]);

  // Pagination slice
  const resolvedTotal = manualPagination ? (totalCount ?? data.length) : sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(resolvedTotal / Math.max(1, currentPageSize)));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const visibleRows = useMemo(() => {
    if (!paginated || manualPagination) return sortedRows;
    const start = (safePage - 1) * currentPageSize;
    return sortedRows.slice(start, start + currentPageSize);
  }, [sortedRows, paginated, manualPagination, safePage, currentPageSize]);

  // Selection helpers
  const visibleRowKeys = useMemo(
    () => visibleRows.map((row, idx) => getRowId(row, idx)),
    [visibleRows, getRowId],
  );

  const allVisibleSelected =
    visibleRowKeys.length > 0 && visibleRowKeys.every((key) => selectedSet.has(key));
  const someVisibleSelected =
    visibleRowKeys.some((key) => selectedSet.has(key)) && !allVisibleSelected;

  const commitSelection = (nextKeys: string[]) => {
    if (controlledSelectedKeys === undefined) {
      setInternalSelectedKeys(nextKeys);
    }
    const nextSet = new Set(nextKeys);
    const matchedRows = data.filter((row, idx) => nextSet.has(getRowId(row, idx)));
    onSelectionChange?.(nextKeys, matchedRows);
  };

  const toggleRowSelection = (key: string) => {
    if (selectionMode === 'single') {
      commitSelection(selectedSet.has(key) ? [] : [key]);
      return;
    }
    if (selectedSet.has(key)) {
      commitSelection(selectedKeys.filter((k) => k !== key));
    } else {
      commitSelection([...selectedKeys, key]);
    }
  };

  const toggleAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(visibleRowKeys);
      commitSelection(selectedKeys.filter((k) => !visibleSet.has(k)));
    } else {
      const merged = Array.from(new Set([...selectedKeys, ...visibleRowKeys]));
      commitSelection(merged);
    }
  };

  const handlePageChange = (nextPage: number) => {
    if (controlledPage === undefined) setInternalPage(nextPage);
    onPageChange?.(nextPage);
  };

  const handlePageSizeChange = (nextSize: number) => {
    if (controlledPageSize === undefined) setInternalPageSize(nextSize);
    if (controlledPage === undefined) setInternalPage(1);
    onPageSizeChange?.(nextSize);
    onPageChange?.(1);
  };

  const totalColumnSpan = columns.length + (selectionMode !== 'none' ? 1 : 0);

  return (
    <div
      className={cn(
        'flex w-full flex-col overflow-hidden ui-raised min-w-0 rounded-2xl',
        className,
      )}
    >
      {(searchable || toolbarActions || (selectionMode !== 'none' && selectedKeys.length > 0)) && (
        <div className="flex flex-col gap-3 border-b border-ui-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            {searchable && (
              <div className="relative w-full sm:max-w-xs">
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ui-muted" />
                <input
                  type="text"
                  value={globalFilter}
                  onChange={(e) => handleGlobalSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="h-9 w-full rounded-lg border border-ui-line bg-ui-bg/50 pl-9 pr-8 text-sm text-ui-text placeholder:text-ui-muted/75 transition-colors focus:border-ui-primary focus:bg-ui-card focus:outline-none focus:ring-2 focus:ring-ui-ring/35"
                />
                {globalFilter && (
                  <button
                    type="button"
                    onClick={() => handleGlobalSearchChange('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-ui-muted hover:text-ui-text cursor-pointer"
                  >
                    <CloseIcon className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            {selectionMode !== 'none' && selectedKeys.length > 0 && (
              <div className="inline-flex items-center gap-2 rounded-lg bg-ui-primary/8 px-2.5 py-1 text-xs font-medium text-ui-primary">
                <span>{selectedKeys.length} selected</span>
                <button
                  type="button"
                  onClick={() => commitSelection([])}
                  className="text-ui-secondary hover:underline cursor-pointer"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {toolbarActions && <div className="flex items-center gap-2">{toolbarActions}</div>}
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-ui-line bg-ui-surface-subtle text-xs font-semibold uppercase tracking-wide text-ui-muted">
              {selectionMode !== 'none' && (
                <th className="w-11 px-4 py-3 text-left">
                  {selectionMode === 'multiple' && (
                    <Checkbox
                      aria-label="Select all visible rows"
                      checked={allVisibleSelected}
                      indeterminate={someVisibleSelected}
                      onChange={toggleAllVisible}
                    />
                  )}
                </th>
              )}

              {columns.map((col) => {
                const sortIdx = sorting.findIndex((s) => s.columnId === col.id);
                const sortState = sortIdx >= 0 ? sorting[sortIdx] : null;
                const alignClass = ALIGN_CLASSES[col.align ?? 'left'];

                return (
                  <th
                    key={col.id}
                    scope="col"
                    style={{ width: col.width }}
                    aria-sort={
                      sortState
                        ? sortState.direction === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : col.sortable
                          ? 'none'
                          : undefined
                    }
                    className={cn('px-4 py-3 font-semibold select-none', alignClass, col.headerClassName)}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={(e: MouseEvent<HTMLButtonElement>) =>
                          handleSortClick(col.id, e.shiftKey)
                        }
                        title="Click to sort (Shift+click for multi-column sort)"
                        className={cn(
                          'inline-flex items-center gap-1.5 transition-colors hover:text-ui-primary cursor-pointer',
                          sortState && 'text-ui-primary',
                        )}
                      >
                        <span>{col.header}</span>
                        <span className="inline-flex items-center">
                          {sortState?.direction === 'asc' ? (
                            <ChevronUpIcon className="h-3.5 w-3.5 text-ui-secondary" />
                          ) : sortState?.direction === 'desc' ? (
                            <ChevronDownIcon className="h-3.5 w-3.5 text-ui-secondary" />
                          ) : (
                            <SortArrowsIcon className="h-3.5 w-3.5 opacity-45" />
                          )}
                          {sorting.length > 1 && sortState && (
                            <span className="ml-0.5 text-[10px] font-bold text-ui-secondary">
                              {sortIdx + 1}
                            </span>
                          )}
                        </span>
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>

            {hasFilterableColumns && (
              <tr className="border-b border-ui-line bg-ui-card">
                {selectionMode !== 'none' && <th className="px-4 py-2" />}
                {columns.map((col) => (
                  <th key={`${col.id}-filter`} className="px-4 py-2 font-normal">
                    {col.filterable && (
                      <input
                        type="text"
                        value={columnFilters[col.id] ?? ''}
                        onChange={(e) => handleColumnFilterChange(col.id, e.target.value)}
                        placeholder={col.filterPlaceholder ?? 'Filter…'}
                        aria-label={`Filter ${col.id}`}
                        className="h-8 w-full rounded-md border border-ui-line bg-ui-bg/40 px-2.5 text-xs text-ui-text placeholder:text-ui-muted/70 focus:border-ui-primary focus:bg-ui-card focus:outline-none focus:ring-1 focus:ring-ui-ring"
                      />
                    )}
                  </th>
                ))}
              </tr>
            )}
          </thead>

          <tbody className="divide-y divide-ui-line bg-ui-card">
            {isLoading ? (
              Array.from({ length: skeletonRows }, (_, rowIdx) => (
                <tr key={`skeleton-${rowIdx}`}>
                  {selectionMode !== 'none' && (
                    <td className="px-4 py-3.5">
                      <Skeleton width={16} height={16} />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={`${col.id}-sk-${rowIdx}`} className="px-4 py-3.5">
                      <Skeleton variant="text" className="h-4 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : visibleRows.length === 0 ? (
              <tr>
                <td colSpan={totalColumnSpan} className="p-0">
                  {emptyState ?? (
                    <EmptyState
                      title="No records found"
                      description="Try adjusting your search or filter criteria."
                    />
                  )}
                </td>
              </tr>
            ) : (
              visibleRows.map((row, rowIndex) => {
                const rowKey = getRowId(row, rowIndex);
                const isSelected = selectedSet.has(rowKey);

                return (
                  <tr
                    key={rowKey}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      'transition-colors',
                      isSelected ? 'bg-ui-primary/6' : 'hover:bg-ui-surface-subtle',
                      onRowClick && 'cursor-pointer',
                    )}
                  >
                    {selectionMode !== 'none' && (
                      <td
                        className="px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          aria-label={`Select row ${rowKey}`}
                          checked={isSelected}
                          onChange={() => toggleRowSelection(rowKey)}
                        />
                      </td>
                    )}

                    {columns.map((col) => {
                      const rawValue = getRawCellValue(row, col);
                      const alignClass = ALIGN_CLASSES[col.align ?? 'left'];
                      return (
                        <td
                          key={col.id}
                          className={cn('px-4 py-3 text-ui-text', alignClass, col.cellClassName)}
                        >
                          {col.cell
                            ? col.cell(row, rowIndex)
                            : rawValue === null || rawValue === undefined
                              ? '—'
                              : String(rawValue)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {paginated && (
        <div className="border-t border-ui-line bg-ui-surface-subtle/60 px-4 py-3">
          <Pagination
            totalItems={resolvedTotal}
            page={safePage}
            pageSize={currentPageSize}
            pageSizeOptions={pageSizeOptions}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      )}
    </div>
  );
}
