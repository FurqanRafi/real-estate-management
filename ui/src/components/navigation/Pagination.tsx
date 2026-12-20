'use client';

import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { formatNumber } from '../../utils/formatters';
import { usePagination } from '../../hooks/usePagination';
import { ChevronLeftIcon, ChevronRightIcon } from '../icons/Icons';

export interface PaginationProps extends HTMLAttributes<HTMLDivElement> {
  totalItems: number;
  page?: number;
  defaultPage?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: readonly number[];
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  showPageSizeSelector?: boolean;
  showSummary?: boolean;
  siblingCount?: number;
}

export const Pagination = forwardRef<HTMLDivElement, PaginationProps>(
  (
    {
      totalItems,
      page: controlledPage,
      defaultPage = 1,
      pageSize: controlledPageSize,
      defaultPageSize = 10,
      pageSizeOptions = [10, 25, 50, 100],
      onPageChange,
      onPageSizeChange,
      showPageSizeSelector = true,
      showSummary = true,
      siblingCount = 1,
      className,
      ...props
    },
    ref,
  ) => {
    const pagination = usePagination({
      totalItems,
      initialPage: defaultPage,
      initialPageSize: defaultPageSize,
      page: controlledPage,
      pageSize: controlledPageSize,
      onPageChange,
      onPageSizeChange,
      siblingCount,
    });

    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
          className,
        )}
        {...props}
      >
        <div className="flex flex-wrap items-center gap-3 text-xs text-ui-muted">
          {showSummary && (
            <span className="tabular-nums">
              Showing{' '}
              <strong className="font-semibold text-ui-text">
                {formatNumber(pagination.startIndex)}–{formatNumber(pagination.endIndex)}
              </strong>{' '}
              of <strong className="font-semibold text-ui-text">{formatNumber(totalItems)}</strong>
            </span>
          )}

          {showPageSizeSelector && (
            <label className="inline-flex items-center gap-1.5">
              <span>Rows</span>
              <select
                aria-label="Rows per page"
                value={pagination.pageSize}
                onChange={(e) => pagination.setPageSize(Number(e.target.value))}
                className="h-8 rounded-lg border border-ui-line bg-ui-card px-2 text-xs font-medium text-ui-text focus:border-ui-primary focus:outline-none focus:ring-2 focus:ring-ui-ring/35 cursor-pointer"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <nav aria-label="Pagination" className="flex items-center gap-1">
          <button
            type="button"
            disabled={!pagination.hasPrevious}
            onClick={pagination.prevPage}
            aria-label="Previous page"
            className={cn(
              'inline-flex h-8 items-center gap-1 rounded-lg border border-ui-line bg-ui-card px-2.5 text-xs font-medium text-ui-text transition-colors cursor-pointer',
              'hover:bg-ui-surface-subtle hover:border-ui-primary/40 disabled:cursor-not-allowed disabled:opacity-45',
            )}
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          {pagination.range.map((item, idx) =>
            item === 'ellipsis' ? (
              <span
                key={`ellipsis-${idx}`}
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center text-xs text-ui-muted"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                aria-current={item === pagination.page ? 'page' : undefined}
                onClick={() => pagination.setPage(item)}
                className={cn(
                  'inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-medium tabular-nums transition-colors cursor-pointer',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring',
                  item === pagination.page
                    ? 'bg-ui-primary-gradient text-ui-primary-foreground shadow-sm'
                    : 'border border-ui-line bg-ui-card text-ui-text hover:bg-ui-surface-subtle hover:border-ui-primary/40',
                )}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={!pagination.hasNext}
            onClick={pagination.nextPage}
            aria-label="Next page"
            className={cn(
              'inline-flex h-8 items-center gap-1 rounded-lg border border-ui-line bg-ui-card px-2.5 text-xs font-medium text-ui-text transition-colors cursor-pointer',
              'hover:bg-ui-surface-subtle hover:border-ui-primary/40 disabled:cursor-not-allowed disabled:opacity-45',
            )}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </button>
        </nav>
      </div>
    );
  },
);

Pagination.displayName = 'Pagination';
