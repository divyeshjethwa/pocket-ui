import type { ReactNode } from 'react';

/** Where a column's value appears in the phone (card) layout. */
export type TableMobileRole = 'title' | 'subtitle' | 'meta' | 'badge' | 'hidden';

/** Per-column filter shown in the Filters panel. */
export type TableColumnFilter =
  | { type: 'text'; placeholder?: string }
  | { type: 'select'; options: { label: string; value: string }[] }
  | { type: 'numberRange'; unit?: string };

/** Where a custom cell is being drawn, so it can adapt (e.g. smaller text in card meta lines). */
export interface TableCellContext {
  layout: 'table' | 'card';
  /** The column's role in the card layout (only for `layout: 'card'`). */
  role?: TableMobileRole;
}

/** Values a column accessor may return. Dates sort chronologically. */
export type TableCellValue = string | number | boolean | Date | null | undefined;

export interface TableColumn<T> {
  /** Stable id, used in sort and filter state. */
  id: string;
  /** Header text. Also the label for this value in the phone layout. */
  header: string;
  /** A key of the row, or a function returning the value to sort, filter and search on. */
  accessor: (keyof T & string) | ((row: T) => TableCellValue);
  /** Custom cell content. Defaults to the value as text. */
  cell?: (row: T, value: TableCellValue, context: TableCellContext) => ReactNode;
  /** Header can be pressed to sort. @default false */
  sortable?: boolean;
  /** Custom ascending comparator, e.g. by duration rather than text. */
  sortFn?: (a: T, b: T) => number;
  /** Adds this column to the Filters panel. */
  filter?: TableColumnFilter;
  /** Included in the search box. @default true for text and number values */
  searchable?: boolean;
  /** Width in pt. @default 160 */
  width?: number;
  /** @default 80 */
  minWidth?: number;
  /** @default 600 */
  maxWidth?: number;
  /** Can be resized by dragging the header edge (web). @default true */
  resizable?: boolean;
  /** @default 'start' (numbers usually look best at 'end') */
  align?: 'start' | 'center' | 'end';
  /**
   * Role in the phone layout. Defaults: the first column is the title, others are
   * "Header: value" meta lines.
   */
  mobile?: TableMobileRole;
}

export interface TableSort {
  id: string;
  desc: boolean;
}

/**
 * Filter values by column id: a string for `text`, `string[]` for `select`,
 * `[min, max]` (either may be `undefined`) for `numberRange`.
 */
export type TableFilters = Record<string, unknown>;

/** Everything the server needs to return the right page. */
export interface TableQuery {
  sort: TableSort[];
  filters: TableFilters;
  search: string;
  pageIndex: number;
  pageSize: number;
}

export interface TableBulkContext<T> {
  /** Ids of every selected row, including rows on other pages. */
  ids: string[];
  /** Selected rows that are currently loaded. */
  rows: T[];
  /** Clears the selection. */
  clear: () => void;
}

export interface TableProps<T> {
  /** The rows to show: all rows in client mode, or the current page in server mode. */
  data: T[];
  columns: TableColumn<T>[];
  /** Stable id for each row (used for selection, expansion and keys). */
  getRowId: (row: T) => string;
  /** Accessible name of the table, e.g. "Contacts". Also shown as a heading if `title` isn't set. */
  accessibilityLabel: string;
  /** Visible heading above the toolbar. */
  title?: string;

  /**
   * `client`: sort, filter, search and paginate `data` here.
   * `server`: `data` is already the right page; listen to `onQueryChange` and pass `totalRows`.
   * @default 'client'
   */
  mode?: 'client' | 'server';
  /** Total rows on the server (server mode), for "1–25 of 312" and paging. */
  totalRows?: number;
  /** Called when sort, filters, search or page change (search is debounced in server mode). */
  onQueryChange?: (query: TableQuery) => void;
  /** Starting sort, filters, search and page. */
  initialQuery?: Partial<TableQuery>;
  /** @default [10, 25, 50, 100] */
  pageSizeOptions?: number[];

  /** Shows a search box. @default true */
  searchable?: boolean;
  /** @default 'Search' */
  searchPlaceholder?: string;

  /** Adds checkboxes for selecting rows. */
  selectable?: boolean;
  /** Called with selected ids (all pages) and the loaded selected rows. */
  onSelectionChange?: (ids: string[], rows: T[]) => void;
  /** Actions shown in the bar that replaces the toolbar while rows are selected. */
  bulkActions?: (context: TableBulkContext<T>) => ReactNode;

  /** Called when a row is pressed (or activated from the keyboard). */
  onRowPress?: (row: T) => void;
  /** Detail content shown under a row when it's expanded. Adds an expand button to each row. */
  renderExpanded?: (row: T) => ReactNode;

  /** Shows skeleton rows and marks the table busy. */
  loading?: boolean;
  /** Shows an error message with a Retry button. */
  error?: string;
  onRetry?: () => void;
  /** What to show when there are no rows (and no search or filters are active). */
  emptyState?: { title: string; description?: string; action?: ReactNode };

  /** @default 'comfortable' */
  density?: 'comfortable' | 'compact';
  /** Shade alternate rows. @default false */
  striped?: boolean;
  /** Keep the header visible while scrolling (web). @default true */
  stickyHeader?: boolean;
  /** Keep the first column visible while scrolling sideways (web). @default true */
  stickyFirstColumn?: boolean;
  /** Max height before the table scrolls vertically (wide layout). @default 520 */
  maxHeight?: number;
  /** Starting column widths by id, e.g. restored from storage. */
  initialColumnWidths?: Record<string, number>;
  /** Called after a column is resized, e.g. to persist widths. */
  onColumnWidthsChange?: (widths: Record<string, number>) => void;

  /** Below this container width (pt), rows become cards. @default 600 */
  mobileBreakpoint?: number;
  /**
   * Paging in the card layout: 'loadMore' appends rows (client mode),
   * 'pager' keeps previous/next. Server mode always uses 'pager'.
   * @default 'loadMore'
   */
  mobilePagination?: 'loadMore' | 'pager';

  /** Used to find the table in tests. */
  testID?: string;
}
