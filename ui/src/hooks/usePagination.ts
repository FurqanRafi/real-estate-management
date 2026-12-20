'use client';

import { useCallback, useMemo, useState } from 'react';
import { clamp } from '../utils/formatters';

export interface UsePaginationOptions {
  totalItems: number;
  initialPage?: number;
  initialPageSize?: number;
  /** Controlled 1-based page */
  page?: number;
  /** Controlled page size */
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  siblingCount?: number;
}

export type PaginationRangeItem = number | 'ellipsis';

export interface UsePaginationResult {
  page: number;
  pageSize: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  hasPrevious: boolean;
  hasNext: boolean;
  range: PaginationRangeItem[];
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  nextPage: () => void;
  prevPage: () => void;
}

export function usePagination({
  totalItems,
  initialPage = 1,
  initialPageSize = 10,
  page: controlledPage,
  pageSize: controlledPageSize,
  onPageChange,
  onPageSizeChange,
  siblingCount = 1,
}: UsePaginationOptions): UsePaginationResult {
  const [internalPage, setInternalPage] = useState(initialPage);
  const [internalPageSize, setInternalPageSize] = useState(initialPageSize);

  const pageSize = controlledPageSize ?? internalPageSize;
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, pageSize)));
  const rawPage = controlledPage ?? internalPage;
  const page = clamp(rawPage, 1, totalPages);

  const setPage = useCallback(
    (nextPage: number) => {
      const clamped = clamp(nextPage, 1, totalPages);
      if (controlledPage === undefined) {
        setInternalPage(clamped);
      }
      onPageChange?.(clamped);
    },
    [controlledPage, onPageChange, totalPages],
  );

  const setPageSize = useCallback(
    (nextSize: number) => {
      const safeSize = Math.max(1, nextSize);
      if (controlledPageSize === undefined) {
        setInternalPageSize(safeSize);
      }
      if (controlledPage === undefined) {
        setInternalPage(1);
      }
      onPageSizeChange?.(safeSize);
      onPageChange?.(1);
    },
    [controlledPage, controlledPageSize, onPageChange, onPageSizeChange],
  );

  const nextPage = useCallback(() => setPage(page + 1), [page, setPage]);
  const prevPage = useCallback(() => setPage(page - 1), [page, setPage]);

  const startIndex = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, totalItems);

  const range = useMemo<PaginationRangeItem[]>(() => {
    const totalPageNumbers = siblingCount * 2 + 5;
    if (totalPages <= totalPageNumbers) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const leftSibling = Math.max(page - siblingCount, 1);
    const rightSibling = Math.min(page + siblingCount, totalPages);

    const showLeftEllipsis = leftSibling > 2;
    const showRightEllipsis = rightSibling < totalPages - 1;

    if (!showLeftEllipsis && showRightEllipsis) {
      const leftCount = 3 + 2 * siblingCount;
      const leftRange = Array.from({ length: leftCount }, (_, i) => i + 1);
      return [...leftRange, 'ellipsis', totalPages];
    }

    if (showLeftEllipsis && !showRightEllipsis) {
      const rightCount = 3 + 2 * siblingCount;
      const rightRange = Array.from({ length: rightCount }, (_, i) => totalPages - rightCount + 1 + i);
      return [1, 'ellipsis', ...rightRange];
    }

    const middleRange = Array.from(
      { length: rightSibling - leftSibling + 1 },
      (_, i) => leftSibling + i,
    );
    return [1, 'ellipsis', ...middleRange, 'ellipsis', totalPages];
  }, [page, siblingCount, totalPages]);

  return {
    page,
    pageSize,
    totalPages,
    startIndex,
    endIndex,
    hasPrevious: page > 1,
    hasNext: page < totalPages,
    range,
    setPage,
    setPageSize,
    nextPage,
    prevPage,
  };
}
