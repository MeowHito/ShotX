'use client';

import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * A virtualized grid of drive items (TanStack Virtual, window scrolling) with infinite scroll:
 * only the visible rows are in the DOM, and the next cursor page loads as the user nears the end.
 * Columns follow the container width (two on phones). The list layout is one column of fixed
 * rows. `scrollToIndex` brings a keyboard-focused item into view (it may not be rendered yet).
 */

const MIN_CELL_PX = 160;
const GAP_PX = 12;
/** Room under each square thumbnail for the name and status line. */
const CAPTION_PX = 64;
/** Height of a row in the list layout (a 44 px touch target plus padding). */
const LIST_ROW_PX = 56;

export function columnsFor(
  width: number,
  minCellPx = MIN_CELL_PX,
  gapPx = GAP_PX,
  minColumns = 2,
  maxColumns = Number.POSITIVE_INFINITY,
): number {
  const fit = Math.floor((width + gapPx) / (minCellPx + gapPx));
  return Math.min(maxColumns, Math.max(minColumns, fit));
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Width of the element and its offset from the top of the page (the virtualizer's scrollMargin). */
function useBox(ref: React.RefObject<HTMLElement | null>): { width: number; top: number } {
  const [box, setBox] = useState({ width: 0, top: 0 });
  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (element === null) return;
    const measure = () => {
      const width = element.clientWidth || window.innerWidth;
      const top = element.getBoundingClientRect().top + window.scrollY;
      setBox((prev) => (prev.width === width && prev.top === top ? prev : { width, top }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return box;
}

export interface DriveGridProps<T extends { id: string }> {
  items: readonly T[];
  renderItem: (item: T) => ReactNode;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => unknown;
  /** Accessible name of the grid. */
  label: string;
  loadingMoreLabel: string;
  /** Narrowest cell before another column is added (default 160 px). */
  minCellPx?: number;
  /** Height under each cell's picture (default 64 px for name and status; 0 for photos only). */
  captionPx?: number;
  /** Height of each cell's picture as a share of its width (default 1, square; 0.75 for 4:3). */
  cellAspect?: number;
  /** Height of a row in the list layout (default 56 px). */
  listRowPx?: number;
  gapPx?: number;
  /** Fewest columns in the grid layout (default 2). */
  minColumns?: number;
  /** Most columns in the grid layout (default: as many as fit). */
  maxColumns?: number;
  layout?: 'grid' | 'list';
  /** Scroll this item index into view (keyboard focus). */
  scrollToIndex?: number | null;
  /** Columns now shown (arrow keys move up and down by this). */
  onColumnsChange?: (columns: number) => void;
}

export function DriveGrid<T extends { id: string }>({
  items,
  renderItem,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  label,
  loadingMoreLabel,
  minCellPx = MIN_CELL_PX,
  captionPx = CAPTION_PX,
  cellAspect = 1,
  listRowPx = LIST_ROW_PX,
  gapPx = GAP_PX,
  minColumns = 2,
  maxColumns,
  layout = 'grid',
  scrollToIndex = null,
  onColumnsChange,
}: DriveGridProps<T>) {
  const list = layout === 'list';
  const GAP = list ? 4 : gapPx;
  const containerRef = useRef<HTMLDivElement>(null);
  const { width, top } = useBox(containerRef);
  const columns = list ? 1 : columnsFor(width || 360, minCellPx, GAP, minColumns, maxColumns);
  const cellWidth = ((width || 360) - GAP * (columns - 1)) / columns;
  const rowHeight = list ? listRowPx + GAP : Math.round(cellWidth * cellAspect + captionPx + GAP);
  const rowCount = Math.ceil(items.length / columns);

  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => rowHeight,
    overscan: 4,
    scrollMargin: top,
  });

  useEffect(() => {
    virtualizer.measure();
  }, [rowHeight, virtualizer]);

  useEffect(() => {
    onColumnsChange?.(columns);
  }, [columns, onColumnsChange]);

  useEffect(() => {
    if (scrollToIndex === null || scrollToIndex < 0) return;
    virtualizer.scrollToIndex(Math.floor(scrollToIndex / columns), { align: 'auto' });
  }, [scrollToIndex, columns, virtualizer]);

  const virtualRows = virtualizer.getVirtualItems();
  const lastRow = virtualRows.at(-1)?.index ?? -1;
  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && lastRow >= rowCount - 3) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, lastRow, rowCount, fetchNextPage]);

  return (
    <div ref={containerRef}>
      <div
        role="list"
        aria-label={label}
        aria-busy={isFetchingNextPage}
        style={{ height: virtualizer.getTotalSize(), position: 'relative', width: '100%' }}
      >
        {virtualRows.map((row) => {
          const rowItems = items.slice(row.index * columns, row.index * columns + columns);
          return (
            <div
              key={row.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: rowHeight - GAP,
                transform: `translateY(${row.start - virtualizer.options.scrollMargin}px)`,
                display: 'grid',
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                gap: GAP,
              }}
            >
              {rowItems.map((item) => (
                <div role="listitem" key={item.id} className="min-w-0">
                  {renderItem(item)}
                </div>
              ))}
            </div>
          );
        })}
      </div>
      {isFetchingNextPage ? (
        <p className="py-4 text-center text-sm text-muted-foreground" role="status">
          {loadingMoreLabel}
        </p>
      ) : null}
    </div>
  );
}
