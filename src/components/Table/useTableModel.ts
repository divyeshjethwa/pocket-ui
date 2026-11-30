import {
  columnFilteringFeature,
  columnSizingFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  filterFn_inNumberRange,
  globalFilteringFeature,
  rowExpandingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnSizingState,
  type ExpandedState,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Updater,
  functionalUpdate,
} from '@tanstack/react-table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { TableCellValue, TableColumn, TableFilters, TableProps, TableQuery } from './types';

/**
 * Only the TanStack features the Table uses, registered once at module scope
 * (keeps the bundle small and the table's inputs stable).
 */
export const features = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
  rowExpandingFeature,
  columnSizingFeature,
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime },
  filterFns: { includesString: filterFn_includesString, inNumberRange: filterFn_inNumberRange },
});

export type Features = typeof features;

const DEFAULT_WIDTH = 160;
const SEARCH_DEBOUNCE_MS = 300;

/** The value of a column for a row, through its accessor. */
export function readValue<T>(column: TableColumn<T>, row: T): TableCellValue {
  return typeof column.accessor === 'function'
    ? column.accessor(row)
    : (row[column.accessor] as TableCellValue);
}

/** Display text for a value: dates use the user's locale. */
export function formatValue(value: TableCellValue): string {
  if (value === null || value === undefined) return '—';
  if (value instanceof Date) {
    return value.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

function toFilterRecord(state: ColumnFiltersState): TableFilters {
  return Object.fromEntries(state.map((f) => [f.id, f.value]));
}

function fromFilterRecord(filters: TableFilters | undefined): ColumnFiltersState {
  return Object.entries(filters ?? {}).map(([id, value]) => ({ id, value }));
}

/** Is a filter value "empty" (so it shouldn't count as an active filter)? */
export function isEmptyFilter(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (Array.isArray(value)) {
    return value.length === 0 || value.every((v) => v === undefined || v === null || v === '');
  }
  return false;
}

/** Builds TanStack's table from PocketUI's props and owns all table state. */
export function useTableModel<T extends RowData>(props: TableProps<T>) {
  const {
    data,
    columns,
    getRowId,
    mode = 'client',
    totalRows,
    onQueryChange,
    initialQuery,
    selectable = false,
    onSelectionChange,
    renderExpanded,
    initialColumnWidths,
  } = props;
  const server = mode === 'server';

  const [sorting, setSorting] = useState<SortingState>(initialQuery?.sort ?? []);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(() =>
    fromFilterRecord(initialQuery?.filters),
  );
  const [globalFilter, setGlobalFilter] = useState(initialQuery?.search ?? '');
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: initialQuery?.pageIndex ?? 0,
    pageSize: initialQuery?.pageSize ?? props.pageSizeOptions?.[0] ?? 10,
  });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(initialColumnWidths ?? {});

  // Any change to what's shown sends the user back to the first page.
  const toFirstPage = useCallback(() => setPagination((p) => ({ ...p, pageIndex: 0 })), []);
  const onSortingChange = useCallback(
    (u: Updater<SortingState>) => {
      setSorting(u);
      toFirstPage();
    },
    [toFirstPage],
  );
  const onColumnFiltersChange = useCallback(
    (u: Updater<ColumnFiltersState>) => {
      setColumnFilters((old) => functionalUpdate(u, old).filter((f) => !isEmptyFilter(f.value)));
      toFirstPage();
    },
    [toFirstPage],
  );
  const onGlobalFilterChange = useCallback(
    (u: Updater<string>) => {
      setGlobalFilter(u);
      toFirstPage();
    },
    [toFirstPage],
  );

  const columnDefs = useMemo(
    () =>
      columns.map(
        (c) =>
          ({
            id: c.id,
            header: c.header,
            accessorFn: (row: T) => readValue(c, row),
            enableSorting: c.sortable ?? false,
            sortFn: c.sortFn
              ? (a: { original: T }, b: { original: T }) => c.sortFn!(a.original, b.original)
              : 'auto',
            sortUndefined: 'last',
            enableColumnFilter: Boolean(c.filter),
            filterFn:
              c.filter?.type === 'text'
                ? 'includesString'
                : c.filter?.type === 'numberRange'
                  ? 'inNumberRange'
                  : c.filter?.type === 'select'
                    ? (row: { getValue: (id: string) => unknown }, id: string, value: string[]) =>
                        !value?.length || value.includes(String(row.getValue(id)))
                    : undefined,
            enableGlobalFilter: c.searchable,
            size: c.width ?? DEFAULT_WIDTH,
            minSize: c.minWidth ?? 80,
            maxSize: c.maxWidth ?? 600,
          }) as unknown as ColumnDef<Features, T, unknown>,
      ),
    [columns],
  );

  const table = useTable({
    features,
    columns: columnDefs,
    data,
    getRowId: (row) => getRowId(row),
    state: {
      sorting,
      columnFilters,
      globalFilter,
      pagination,
      rowSelection,
      expanded,
      columnSizing,
    },
    onSortingChange,
    onColumnFiltersChange,
    onGlobalFilterChange,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    onExpandedChange: setExpanded,
    onColumnSizingChange: setColumnSizing,
    globalFilterFn: 'includesString',
    manualSorting: server,
    manualFiltering: server,
    manualPagination: server,
    rowCount: server ? (totalRows ?? data.length) : undefined,
    autoResetPageIndex: false,
    enableRowSelection: selectable,
    getRowCanExpand: () => Boolean(renderExpanded),
  });

  // Debounce search before it reaches the server.
  const [debouncedSearch, setDebouncedSearch] = useState(globalFilter);
  useEffect(() => {
    if (!server) return;
    const id = setTimeout(() => setDebouncedSearch(globalFilter), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [globalFilter, server]);
  const search = server ? debouncedSearch : globalFilter;

  // Report the query on mount and whenever it changes.
  // Keep the latest callbacks without re-running effects when they change identity.
  const onQueryChangeRef = useRef(onQueryChange);
  const onSelectionChangeRef = useRef(onSelectionChange);
  useEffect(() => {
    onQueryChangeRef.current = onQueryChange;
    onSelectionChangeRef.current = onSelectionChange;
  });
  useEffect(() => {
    const query: TableQuery = {
      sort: sorting.map((s) => ({ id: s.id, desc: s.desc })),
      filters: toFilterRecord(columnFilters),
      search,
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize,
    };
    onQueryChangeRef.current?.(query);
  }, [sorting, columnFilters, search, pagination]);

  // Report selection changes.
  const firstSelection = useRef(true);
  useEffect(() => {
    if (firstSelection.current) {
      firstSelection.current = false;
      return;
    }
    const ids = Object.keys(rowSelection).filter((id) => rowSelection[id]);
    const rows = data.filter((row) => ids.includes(getRowId(row)));
    onSelectionChangeRef.current?.(ids, rows);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- report only on selection change
  }, [rowSelection]);

  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id]);

  return {
    table,
    server,
    sorting,
    columnFilters,
    globalFilter,
    pagination,
    selectedIds,
    columnSizing,
    setColumnSizing,
    setGlobalFilter: onGlobalFilterChange,
    setColumnFilters: onColumnFiltersChange,
    setSorting: onSortingChange,
    setPagination,
    clearSelection: () => setRowSelection({}),
  };
}

export type TableModel<T extends RowData> = ReturnType<typeof useTableModel<T>>;
