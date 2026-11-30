import type { RowData } from '@tanstack/react-table';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';

import { visuallyHidden } from '../../platform/webStyle';
import { useTheme } from '../../theme';
import { TableCards } from './TableCards';
import { TableFooter } from './TableFooter';
import { TableGrid } from './TableGrid';
import { tableMessage } from './TableMessage';
import { TableToolbar } from './TableToolbar';
import type { TableProps } from './types';
import { useTableModel } from './useTableModel';

/**
 * A reusable data table for contacts, call logs, users, products and more.
 *
 * - Sorting, search, per-column filters and pagination, on the client or your server
 * - Row selection with a bulk-action bar, row press, expandable detail rows
 * - Resizable columns, sticky header and first column (web), density and striping
 * - Below `mobileBreakpoint` rows become cards, laid out by each column's `mobile` role
 * - Real table semantics, announced sort/page/selection changes, keyboard support
 *
 * Keep `columns` stable (module scope or `useMemo`) so the table doesn't rebuild every render.
 */
export function Table<T extends RowData>(props: TableProps<T>) {
  const theme = useTheme();
  const window = useWindowDimensions();
  const [width, setWidth] = useState(window.width);
  const model = useTableModel(props);
  const isMobile = width < (props.mobileBreakpoint ?? 600);

  const onLayout = (e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.width);
    if (next !== width) setWidth(next);
  };

  // Announce changes that aren't otherwise visible to screen-reader users.
  const [announcement, setAnnouncement] = useState('');
  const mounted = useRef(false);
  const sort = model.sorting[0];
  const pageCount = Math.max(1, model.table.getPageCount());
  useEffect(() => {
    if (!mounted.current) return;
    const header = props.columns.find((c) => c.id === sort?.id)?.header;
    setAnnouncement(
      header
        ? `Sorted by ${header}, ${sort?.desc ? 'descending' : 'ascending'}`
        : 'Sorting removed',
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort?.id, sort?.desc]);
  useEffect(() => {
    if (!mounted.current) return;
    setAnnouncement(`Page ${model.pagination.pageIndex + 1} of ${pageCount}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model.pagination.pageIndex]);
  const selectedCount = model.selectedIds.length;
  useEffect(() => {
    if (!mounted.current) return;
    setAnnouncement(
      selectedCount === 0
        ? 'Selection cleared'
        : `${selectedCount} ${selectedCount === 1 ? 'row' : 'rows'} selected`,
    );
  }, [selectedCount]);
  useEffect(() => {
    mounted.current = true;
  }, []);

  const filtered = model.globalFilter !== '' || model.columnFilters.length > 0;
  const message = tableMessage({
    error: props.error,
    onRetry: props.onRetry,
    hasRows: model.table.getRowModel().rows.length > 0,
    filtered,
    onClearFilters: () => {
      model.setGlobalFilter('');
      model.setColumnFilters([]);
    },
    emptyState: props.emptyState,
  });

  const heading = props.title;

  return (
    <View
      onLayout={onLayout}
      testID={props.testID}
      style={[styles.container, { gap: theme.spacing.md }]}
    >
      {heading && (
        <Text
          role="heading"
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.families.heading,
            fontSize: theme.typography.sizes.xl,
            fontWeight: theme.typography.weights.semibold,
          }}
        >
          {heading}
        </Text>
      )}
      <TableToolbar props={props} model={model} isMobile={isMobile} />
      {isMobile ? (
        <TableCards props={props} model={model} message={message} />
      ) : (
        <View
          style={[
            styles.frame,
            {
              borderRadius: theme.radii.md,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <TableGrid props={props} model={model} message={message} />
        </View>
      )}
      <TableFooter props={props} model={model} isMobile={isMobile} />
      <Text style={visuallyHidden} aria-live="polite" accessibilityLiveRegion="polite">
        {announcement}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
  },
  frame: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
