import type { Header, Row, RowData } from '@tanstack/react-table';
import { ArrowDown, ArrowsDownUp, ArrowUp, CaretDown, CaretRight } from 'phosphor-react-native';
import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type ViewInstance,
  type ViewStyle,
} from 'react-native';

import { useFocusVisible } from '../../hooks/useFocusVisible';
import { webAria } from '../../platform/aria';
import { webStyle } from '../../platform/webStyle';
import { useTheme, type Theme } from '../../theme';
import { Checkbox } from '../Checkbox';
import { Skeleton } from '../Skeleton';
import type { TableColumn, TableProps } from './types';
import { formatValue, readValue, type Features, type TableModel } from './useTableModel';

const SELECT_WIDTH = 48;
const EXPAND_WIDTH = 48;
const RESIZE_STEP = 16;

interface GridProps<T extends RowData> {
  props: TableProps<T>;
  model: TableModel<T>;
  /** Rendered in the body when there are no rows (empty, no results or error). */
  message: ReactNode | null;
}

function alignToJustify(align: TableColumn<unknown>['align']): ViewStyle['justifyContent'] {
  return align === 'end' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start';
}

/** Opaque cell background (sticky cells must hide what scrolls beneath them). */
function baseBackground(theme: Theme, index: number, striped: boolean) {
  return striped && index % 2 === 1 ? theme.colors.background : theme.colors.surface;
}

export function TableGrid<T extends RowData>({ props, model, message }: GridProps<T>) {
  const theme = useTheme();
  const {
    columns,
    selectable = false,
    renderExpanded,
    onRowPress,
    loading = false,
    density = 'comfortable',
    striped = false,
    stickyHeader = true,
    stickyFirstColumn = true,
    maxHeight = 520,
    onColumnWidthsChange,
  } = props;
  const { table } = model;
  const compact = density === 'compact';
  const rowHeight = compact ? 40 : 52;
  const headerHeight = compact ? 36 : 44;
  const byId = new Map(columns.map((c) => [c.id, c]));

  const headers = table.getHeaderGroups()[0]?.headers ?? [];
  const lead = (selectable ? SELECT_WIDTH : 0) + (renderExpanded ? EXPAND_WIDTH : 0);
  const totalWidth = lead + table.getTotalSize();
  const rows = table.getRowModel().rows;
  const firstColumnId = columns[0]?.id;

  // Match scrollbars to the theme (react-native-web drops the CSS color-scheme style).
  const scrollRef = useRef<ViewInstance | null>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = scrollRef.current as unknown as HTMLElement | null;
    if (node) node.style.colorScheme = theme.scheme;
  }, [theme.scheme]);

  /** Sticky-left offset for leading cells (web only). */
  const stickyLeft = (left: number): ViewStyle | undefined =>
    stickyFirstColumn ? webStyle({ position: 'sticky', left, zIndex: 1 }) : undefined;

  const cellBase: ViewStyle = {
    paddingHorizontal: theme.spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  };

  const textStyle = {
    color: theme.colors.text,
    fontFamily: theme.typography.families.body,
    fontSize: compact ? theme.typography.sizes.sm : theme.typography.sizes.md,
  };

  // ---------- Header ----------
  const headerRow = (
    <View role="row" style={[styles.row, { minWidth: totalWidth, minHeight: headerHeight }]}>
      {selectable && (
        <View
          role="columnheader"
          style={[
            cellBase,
            {
              width: SELECT_WIDTH,
              backgroundColor: theme.colors.surface,
              justifyContent: 'center',
            },
            stickyLeft(0),
          ]}
        >
          <View style={styles.cellContent}>
            <Checkbox
              accessibilityLabel="Select all rows on this page"
              checked={
                table.getIsAllPageRowsSelected()
                  ? true
                  : table.getIsSomePageRowsSelected()
                    ? 'indeterminate'
                    : false
              }
              onCheckedChange={(next) => table.toggleAllPageRowsSelected(next)}
              disabled={loading || rows.length === 0}
            />
          </View>
        </View>
      )}
      {renderExpanded && (
        <View
          role="columnheader"
          style={[
            cellBase,
            { width: EXPAND_WIDTH, backgroundColor: theme.colors.surface },
            stickyLeft(selectable ? SELECT_WIDTH : 0),
          ]}
        >
          <Text style={styles.srOnly}>Details</Text>
        </View>
      )}
      {headers.map((header) => (
        <HeaderCell
          key={header.id}
          header={header}
          column={byId.get(header.column.id)!}
          model={model}
          cellBase={cellBase}
          sticky={header.column.id === firstColumnId ? stickyLeft(lead) : undefined}
          onResizeEnd={(id, width) =>
            onColumnWidthsChange?.({ ...model.columnSizing, [id]: width })
          }
        />
      ))}
      {/* Fills any space past the last column so rows always span the full width. */}
      <View
        aria-hidden
        style={[cellBase, styles.filler, { backgroundColor: theme.colors.surface }]}
      />
    </View>
  );

  // ---------- Body ----------
  const renderRow = (row: Row<Features, T>, index: number) => {
    const selected = row.getIsSelected();
    const expanded = row.getIsExpanded();
    const base = baseBackground(theme, index, striped);
    const original = row.original;
    const primaryText = firstColumnId
      ? formatValue(readValue(byId.get(firstColumnId)!, original))
      : '';

    return (
      <Fragment key={row.id}>
        <Pressable
          role="row"
          onPress={onRowPress ? () => onRowPress(original) : undefined}
          // The row is clickable with a mouse; keyboard and screen-reader users get the
          // button in the first cell, so the row itself isn't a focus stop.
          focusable={false}
          accessible={false}
          {...webAria({ 'aria-rowindex': index + 2 })}
          aria-selected={selectable ? selected : undefined}
          style={[
            styles.row,
            { minWidth: totalWidth, minHeight: rowHeight },
            webStyle({ cursor: onRowPress ? 'pointer' : 'default' }),
          ]}
        >
          {({ hovered }: { hovered?: boolean; pressed: boolean }) => {
            const overlay = selected
              ? theme.colors.primaryTint
              : hovered && onRowPress
                ? theme.colors.fieldFill
                : undefined;
            const cellBg = (extra?: ViewStyle | undefined): ViewStyle[] =>
              [cellBase, { backgroundColor: base }, extra].filter(Boolean) as ViewStyle[];
            const tint = overlay ? (
              <View
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, { backgroundColor: overlay }]}
              />
            ) : null;
            return (
              <>
                {selectable && (
                  <View
                    role="cell"
                    style={[
                      ...cellBg(stickyLeft(0)),
                      { width: SELECT_WIDTH, justifyContent: 'center' },
                    ]}
                  >
                    {tint}
                    <View style={styles.cellContent}>
                      <Checkbox
                        accessibilityLabel={`Select ${primaryText}`}
                        checked={selected}
                        onCheckedChange={(next) => row.toggleSelected(next)}
                      />
                    </View>
                  </View>
                )}
                {renderExpanded && (
                  <View
                    role="cell"
                    style={[
                      ...cellBg(stickyLeft(selectable ? SELECT_WIDTH : 0)),
                      { width: EXPAND_WIDTH, justifyContent: 'center' },
                    ]}
                  >
                    {tint}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${expanded ? 'Hide' : 'Show'} details for ${primaryText}`}
                      aria-expanded={expanded}
                      onPress={() => row.toggleExpanded()}
                      hitSlop={10}
                      style={styles.iconButton}
                    >
                      {expanded ? (
                        <CaretDown size={16} weight="bold" color={theme.colors.textMuted} />
                      ) : (
                        <CaretRight size={16} weight="bold" color={theme.colors.textMuted} />
                      )}
                    </Pressable>
                  </View>
                )}
                {row.getAllCells().map((cell) => {
                  const column = byId.get(cell.column.id)!;
                  const value = readValue(column, original);
                  const isFirst = column.id === firstColumnId;
                  const content = column.cell ? (
                    column.cell(original, value, { layout: 'table' })
                  ) : (
                    <Text
                      numberOfLines={1}
                      style={[
                        textStyle,
                        isFirst && onRowPress && { fontWeight: theme.typography.weights.semibold },
                        {
                          textAlign:
                            column.align === 'end'
                              ? 'right'
                              : column.align === 'center'
                                ? 'center'
                                : 'left',
                        },
                        column.align === 'end' && styles.tabular,
                      ]}
                    >
                      {formatValue(value)}
                    </Text>
                  );
                  return (
                    <View
                      key={cell.id}
                      role="cell"
                      style={[
                        ...cellBg(isFirst ? stickyLeft(lead) : undefined),
                        {
                          width: cell.column.getSize(),
                          justifyContent: alignToJustify(column.align),
                        },
                      ]}
                    >
                      {tint}
                      <View style={styles.cellContent}>
                        {isFirst && onRowPress ? (
                          <Pressable
                            accessibilityRole="button"
                            onPress={() => onRowPress(original)}
                            style={({ focused }: { focused?: boolean; pressed: boolean }) => [
                              styles.primaryButton,
                              Platform.OS === 'web' &&
                                (focused
                                  ? {
                                      outlineStyle: 'solid',
                                      outlineWidth: 2,
                                      outlineColor: theme.colors.focusRing,
                                      outlineOffset: 2,
                                    }
                                  : styles.noOutline),
                            ]}
                          >
                            {content}
                          </Pressable>
                        ) : (
                          content
                        )}
                      </View>
                    </View>
                  );
                })}
                <View aria-hidden style={[...cellBg(), styles.filler]}>
                  {tint}
                </View>
              </>
            );
          }}
        </Pressable>
        {expanded && renderExpanded && (
          <View role="row" style={[styles.row, { minWidth: totalWidth }]}>
            <View
              role="cell"
              {...webAria({ 'aria-colspan': headers.length + (selectable ? 1 : 0) + 1 })}
              style={[
                cellBase,
                {
                  flex: 1,
                  minWidth: totalWidth,
                  backgroundColor: theme.colors.background,
                  paddingVertical: theme.spacing.lg,
                  paddingLeft: lead + theme.spacing.md,
                },
              ]}
            >
              {renderExpanded(original)}
            </View>
          </View>
        )}
      </Fragment>
    );
  };

  const skeletonRows = Array.from({ length: Math.min(model.pagination.pageSize, 8) }, (_, i) => (
    <View
      key={`skeleton-${i}`}
      role="row"
      aria-hidden
      style={[styles.row, { minWidth: totalWidth, minHeight: rowHeight }]}
    >
      {lead > 0 && (
        <View style={[cellBase, { width: lead, backgroundColor: theme.colors.surface }]} />
      )}
      {headers.map((header) => (
        <View
          key={header.id}
          style={[cellBase, { width: header.getSize(), backgroundColor: theme.colors.surface }]}
        >
          <Skeleton width={`${60 + ((i * 7 + header.index * 13) % 35)}%`} height={12} />
        </View>
      ))}
      <View style={[cellBase, styles.filler, { backgroundColor: theme.colors.surface }]} />
    </View>
  ));

  const body = (
    <View role="rowgroup">
      {loading ? (
        skeletonRows
      ) : message ? (
        <View role="row" style={[styles.row, { width: '100%' }]}>
          <View
            role="cell"
            {...webAria({ 'aria-colspan': headers.length })}
            style={styles.messageCell}
          >
            {message}
          </View>
        </View>
      ) : (
        rows.map(renderRow)
      )}
    </View>
  );

  const grid = (
    <View
      role="table"
      accessibilityLabel={props.accessibilityLabel}
      aria-busy={loading}
      {...webAria({
        'aria-rowcount':
          (model.server ? (props.totalRows ?? rows.length) : table.getRowCount()) + 1,
        'aria-colcount': headers.length + (selectable ? 1 : 0) + (renderExpanded ? 1 : 0),
      })}
      style={{ minWidth: totalWidth, width: '100%' }}
    >
      {/* The header row group is the sticky element: sticky only works within its parent. */}
      <View
        role="rowgroup"
        style={stickyHeader ? webStyle({ position: 'sticky', top: 0, zIndex: 2 }) : undefined}
      >
        {headerRow}
      </View>
      {body}
    </View>
  );

  if (Platform.OS === 'web') {
    // One scroll container for both axes, so the header and first column can stick.
    return (
      <View
        ref={scrollRef}
        style={[{ maxHeight }, webStyle({ overflow: 'auto' })]}
        testID={props.testID ? `${props.testID}-scroll` : undefined}
      >
        {grid}
      </View>
    );
  }
  // Native wide layout (e.g. iPad): horizontal scroll; the page scrolls vertically.
  return (
    <ScrollView horizontal bounces={false} showsHorizontalScrollIndicator>
      {grid}
    </ScrollView>
  );
}

interface HeaderCellProps<T extends RowData> {
  header: Header<Features, T, unknown>;
  column: TableColumn<T>;
  model: TableModel<T>;
  cellBase: ViewStyle;
  sticky?: ViewStyle;
  /** Called with the final width once a drag or key press finishes. */
  onResizeEnd: (id: string, width: number) => void;
}

function HeaderCell<T extends RowData>({
  header,
  column,
  model,
  cellBase,
  sticky,
  onResizeEnd,
}: HeaderCellProps<T>) {
  const theme = useTheme();
  const tc = header.column;
  const sorted = tc.getIsSorted();
  const canSort = tc.getCanSort();
  const resizable = Platform.OS === 'web' && column.resizable !== false;
  const width = header.getSize();
  const drag = useRef<{ startX: number; startWidth: number } | null>(null);
  const lastWidth = useRef(width);
  const { focusVisible, onFocus, onBlur } = useFocusVisible();

  const setWidth = (next: number) => {
    const min = column.minWidth ?? 80;
    const max = column.maxWidth ?? 600;
    const clamped = Math.round(Math.max(min, Math.min(max, next)));
    model.setColumnSizing((old) => ({ ...old, [column.id]: clamped }));
    lastWidth.current = clamped;
    return clamped;
  };

  const onPointerDown = (event: {
    nativeEvent: { clientX: number };
    preventDefault?: () => void;
  }) => {
    if (Platform.OS !== 'web') return;
    event.preventDefault?.();
    drag.current = { startX: event.nativeEvent.clientX, startWidth: width };
    const move = (e: PointerEvent) => {
      if (!drag.current) return;
      setWidth(drag.current.startWidth + e.clientX - drag.current.startX);
    };
    const up = () => {
      drag.current = null;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      onResizeEnd(column.id, lastWidth.current);
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  };

  const onResizeKey = (event: { nativeEvent: { key: string }; preventDefault?: () => void }) => {
    const { key } = event.nativeEvent;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault?.();
      onResizeEnd(column.id, setWidth(width + (key === 'ArrowRight' ? RESIZE_STEP : -RESIZE_STEP)));
    }
  };

  const label = (
    <Text
      numberOfLines={1}
      style={{
        color: theme.colors.textMuted,
        fontFamily: theme.typography.families.body,
        fontSize: theme.typography.sizes.xs,
        fontWeight: theme.typography.weights.semibold,
        letterSpacing: 0.3,
        textTransform: 'uppercase',
      }}
    >
      {column.header}
    </Text>
  );

  const SortIcon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowsDownUp;

  return (
    <View
      role="columnheader"
      {...webAria({
        'aria-sort': canSort
          ? sorted === 'asc'
            ? 'ascending'
            : sorted === 'desc'
              ? 'descending'
              : 'none'
          : undefined,
      })}
      style={[
        cellBase,
        {
          width,
          backgroundColor: theme.colors.surface,
          justifyContent: alignToJustify(column.align),
        },
        sticky,
      ]}
    >
      {canSort ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={column.header}
          accessibilityHint="Changes the sort order"
          onPress={(e: GestureResponderEvent) => {
            const shift =
              Platform.OS === 'web' &&
              Boolean((e.nativeEvent as unknown as { shiftKey?: boolean }).shiftKey);
            tc.toggleSorting(undefined, shift);
          }}
          style={({ focused }: { focused?: boolean; pressed: boolean }) => [
            styles.sortButton,
            {
              gap: theme.spacing.xs,
              flexDirection: column.align === 'end' ? 'row-reverse' : 'row',
            },
            Platform.OS === 'web' &&
              (focused
                ? {
                    outlineStyle: 'solid',
                    outlineWidth: 2,
                    outlineColor: theme.colors.focusRing,
                    outlineOffset: 2,
                  }
                : styles.noOutline),
          ]}
        >
          {label}
          <SortIcon
            size={14}
            weight="bold"
            color={sorted ? theme.colors.onPrimaryTint : theme.colors.textMuted}
          />
        </Pressable>
      ) : (
        label
      )}
      {resizable && (
        <View
          role="separator"
          aria-label={`Resize ${column.header} column`}
          aria-valuenow={width}
          aria-valuemin={column.minWidth ?? 80}
          aria-valuemax={column.maxWidth ?? 600}
          {...webAria({ 'aria-orientation': 'vertical', tabIndex: 0 })}
          onPointerDown={onPointerDown}
          onKeyDown={onResizeKey}
          onFocus={onFocus}
          onBlur={onBlur}
          style={[styles.resizeHandle, webStyle({ cursor: 'col-resize', userSelect: 'none' })]}
        >
          <View
            style={[
              styles.resizeLine,
              focusVisible
                ? { backgroundColor: theme.colors.focusRing, width: 4, height: '80%' }
                : { backgroundColor: theme.colors.border },
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  messageCell: {
    flex: 1,
  },
  filler: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 0,
  },
  /** Centres content vertically; children like Badge and Checkbox align to the cell's start. */
  cellContent: {
    alignSelf: 'center',
    flexShrink: 1,
    maxWidth: '100%',
  },
  iconButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  primaryButton: {
    flexShrink: 1,
    borderRadius: 4,
  },
  sortButton: {
    alignItems: 'center',
    minHeight: 32,
    borderRadius: 4,
    flexShrink: 1,
  },
  resizeHandle: {
    position: 'absolute',
    right: -5,
    top: 0,
    bottom: 0,
    width: 10,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  resizeLine: {
    width: 2,
    height: '50%',
    borderRadius: 1,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  noOutline: {
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  srOnly: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
  },
});
