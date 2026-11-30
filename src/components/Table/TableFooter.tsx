import type { RowData } from '@tanstack/react-table';
import { CaretLeft, CaretRight } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../theme';
import { Button } from '../Button';
import { Select } from '../Select';
import type { TableProps } from './types';
import type { TableModel } from './useTableModel';

interface FooterProps<T extends RowData> {
  props: TableProps<T>;
  model: TableModel<T>;
  isMobile: boolean;
}

/** "1–25 of 312", rows per page, and previous/next — or "Load more" on phones. */
export function TableFooter<T extends RowData>({ props, model, isMobile }: FooterProps<T>) {
  const theme = useTheme();
  const { table, pagination, server } = model;
  const pageSizeOptions = props.pageSizeOptions ?? [10, 25, 50, 100];
  const total = server ? (props.totalRows ?? 0) : table.getRowCount();
  const pageCount = Math.max(1, table.getPageCount());
  const { pageIndex, pageSize } = pagination;
  const from = total === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min(total, (pageIndex + 1) * pageSize);

  const muted = {
    color: theme.colors.textMuted,
    fontFamily: theme.typography.families.body,
    fontSize: theme.typography.sizes.sm,
  };

  if (props.loading || props.error || total === 0) return null;

  const loadMore = isMobile && !server && (props.mobilePagination ?? 'loadMore') === 'loadMore';
  if (loadMore) {
    const base = pageSizeOptions[0] ?? 10;
    return (
      <View style={[styles.center, { gap: theme.spacing.sm, paddingTop: theme.spacing.sm }]}>
        <Text style={muted}>{`Showing ${to} of ${total}`}</Text>
        {to < total && (
          <Button
            variant="secondary"
            fullWidth
            onPress={() => model.setPagination({ pageIndex: 0, pageSize: pageSize + base })}
          >
            Load more
          </Button>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.footer, { gap: theme.spacing.md, paddingTop: theme.spacing.md }]}>
      <Text style={muted} aria-live="polite">
        {`${from}–${to} of ${total}`}
      </Text>
      <View style={[styles.controls, { gap: theme.spacing.md }]}>
        {!isMobile && (
          <View style={[styles.controls, { gap: theme.spacing.sm }]}>
            <Text style={muted}>Rows per page</Text>
            <Select
              variant="compact"
              accessibilityLabel="Rows per page"
              options={pageSizeOptions.map((n) => ({ label: String(n), value: n }))}
              value={pageSize}
              onValueChange={(size) => model.setPagination({ pageIndex: 0, pageSize: size })}
            />
          </View>
        )}
        <Text style={muted}>{`Page ${pageIndex + 1} of ${pageCount}`}</Text>
        <View style={[styles.controls, { gap: theme.spacing.xs }]}>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<CaretLeft />}
            accessibilityLabel="Previous page"
            disabled={!table.getCanPreviousPage()}
            onPress={() => table.previousPage()}
          >
            Previous
          </Button>
          <Button
            variant="ghost"
            size="sm"
            rightIcon={<CaretRight />}
            accessibilityLabel="Next page"
            disabled={!table.getCanNextPage()}
            onPress={() => table.nextPage()}
          >
            Next
          </Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  center: {
    alignItems: 'center',
  },
});
