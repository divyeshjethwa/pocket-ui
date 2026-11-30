import type { RowData } from '@tanstack/react-table';
import { FunnelSimple, MagnifyingGlass, SortAscending, X } from 'phosphor-react-native';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewInstance } from 'react-native';

import { useTheme } from '../../theme';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Menu } from '../Menu';
import { Popover } from '../Popover';
import { Select } from '../Select';
import { TextField } from '../TextField';
import type { TableColumn, TableProps } from './types';
import { isEmptyFilter, type TableModel } from './useTableModel';

interface ToolbarProps<T extends RowData> {
  props: TableProps<T>;
  model: TableModel<T>;
  isMobile: boolean;
}

/** "Missed, Incoming", "≥ 60 s", "jane"… for a filter chip. */
function summarise<T>(column: TableColumn<T>, value: unknown): string {
  const filter = column.filter;
  if (!filter) return String(value);
  if (filter.type === 'select' && Array.isArray(value)) {
    const labels = value.map((v) => filter.options.find((o) => o.value === v)?.label ?? String(v));
    return labels.length <= 2 ? labels.join(', ') : `${labels.length} selected`;
  }
  if (filter.type === 'numberRange' && Array.isArray(value)) {
    const [min, max] = value as [number | undefined, number | undefined];
    const unit = filter.unit ? ` ${filter.unit}` : '';
    if (min !== undefined && max !== undefined) return `${min}–${max}${unit}`;
    if (min !== undefined) return `≥ ${min}${unit}`;
    return `≤ ${max}${unit}`;
  }
  return String(value);
}

export function TableToolbar<T extends RowData>({ props, model, isMobile }: ToolbarProps<T>) {
  const theme = useTheme();
  const {
    columns,
    searchable = true,
    searchPlaceholder = 'Search',
    selectable,
    bulkActions,
  } = props;
  const filterable = columns.filter((c) => c.filter);
  const sortable = columns.filter((c) => c.sortable);
  const activeFilters = model.columnFilters.filter((f) => !isEmptyFilter(f.value));
  const filtersAnchor = useRef<ViewInstance | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const setFilter = (id: string, value: unknown) =>
    model.setColumnFilters((old) => [...old.filter((f) => f.id !== id), { id, value }]);
  const filterValue = (id: string) => model.columnFilters.find((f) => f.id === id)?.value;

  // Bulk-action bar replaces the toolbar while rows are selected.
  if (selectable && model.selectedIds.length > 0) {
    const ids = model.selectedIds;
    const rows = props.data.filter((row) => ids.includes(props.getRowId(row)));
    return (
      <View
        style={[
          styles.bar,
          {
            gap: theme.spacing.md,
            // Same height as the search field, so the table doesn't jump when rows are selected.
            minHeight: 44,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.xxs,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.primaryTint,
          },
        ]}
      >
        <Text
          style={{
            color: theme.colors.onPrimaryTint,
            fontFamily: theme.typography.families.body,
            fontSize: theme.typography.sizes.md,
            fontWeight: theme.typography.weights.semibold,
          }}
        >
          {`${ids.length} selected`}
        </Text>
        <View style={[styles.actions, { gap: theme.spacing.sm }]}>
          {bulkActions?.({ ids, rows, clear: model.clearSelection })}
          <Button variant="ghost" size="sm" onPress={model.clearSelection}>
            Clear selection
          </Button>
        </View>
      </View>
    );
  }

  const sortedColumn = model.sorting[0];
  const sortLabel = sortedColumn
    ? `${columns.find((c) => c.id === sortedColumn.id)?.header ?? ''} ${sortedColumn.desc ? '↓' : '↑'}`
    : 'None';

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <View style={[styles.bar, { gap: theme.spacing.sm }]}>
        {searchable && (
          <View style={styles.search}>
            <TextField
              label={`Search ${props.accessibilityLabel}`}
              labelHidden
              value={model.globalFilter}
              onChangeText={(text) => model.setGlobalFilter(text)}
              placeholder={searchPlaceholder}
              leftIcon={<MagnifyingGlass />}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        )}
        <View style={[styles.actions, { gap: theme.spacing.sm }]}>
          {isMobile && sortable.length > 0 && (
            <Menu
              accessibilityLabel="Sort by"
              selectionMode="single"
              trigger={(triggerProps) => (
                <Button
                  {...triggerProps}
                  variant="secondary"
                  size="sm"
                  leftIcon={<SortAscending />}
                >
                  {`Sort: ${sortLabel}`}
                </Button>
              )}
              items={sortable.flatMap((c) => [
                {
                  key: `${c.id}-asc`,
                  label: `${c.header} ↑`,
                  checked: sortedColumn?.id === c.id && !sortedColumn.desc,
                  onSelect: () => model.setSorting([{ id: c.id, desc: false }]),
                },
                {
                  key: `${c.id}-desc`,
                  label: `${c.header} ↓`,
                  checked: sortedColumn?.id === c.id && sortedColumn.desc,
                  onSelect: () => model.setSorting([{ id: c.id, desc: true }]),
                },
              ])}
            />
          )}
          {filterable.length > 0 && (
            <View ref={filtersAnchor} collapsable={false}>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<FunnelSimple />}
                hasPopup
                expanded={filtersOpen}
                onPress={() => setFiltersOpen(true)}
                accessibilityLabel={
                  activeFilters.length ? `Filters, ${activeFilters.length} active` : 'Filters'
                }
              >
                {activeFilters.length ? `Filters (${activeFilters.length})` : 'Filters'}
              </Button>
            </View>
          )}
        </View>
      </View>

      {activeFilters.length > 0 && (
        <View style={[styles.chips, { gap: theme.spacing.sm }]}>
          {activeFilters.map((f) => {
            const column = columns.find((c) => c.id === f.id);
            if (!column) return null;
            const text = `${column.header}: ${summarise(column, f.value)}`;
            return (
              <Pressable
                key={f.id}
                accessibilityRole="button"
                accessibilityLabel={`Remove filter ${text}`}
                onPress={() => setFilter(f.id, undefined)}
                hitSlop={6}
                style={[
                  styles.chip,
                  {
                    gap: theme.spacing.xs,
                    paddingHorizontal: theme.spacing.md,
                    borderRadius: theme.radii.pill,
                    backgroundColor: theme.colors.primaryTint,
                  },
                ]}
              >
                <Text
                  style={{
                    color: theme.colors.onPrimaryTint,
                    fontFamily: theme.typography.families.body,
                    fontSize: theme.typography.sizes.sm,
                    fontWeight: theme.typography.weights.medium,
                  }}
                >
                  {text}
                </Text>
                <X size={14} weight="bold" color={theme.colors.onPrimaryTint} />
              </Pressable>
            );
          })}
          <Button variant="ghost" size="sm" onPress={() => model.setColumnFilters([])}>
            Clear all
          </Button>
        </View>
      )}

      <Popover
        visible={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        anchorRef={filtersAnchor}
        placement="bottom-end"
        minWidth={300}
        maxHeight={520}
        accessibilityLabel="Filters"
      >
        <ScrollView contentContainerStyle={{ padding: theme.spacing.lg, gap: theme.spacing.lg }}>
          <View style={[styles.panelHeader]}>
            <Text
              role="heading"
              style={{
                color: theme.colors.text,
                fontFamily: theme.typography.families.heading,
                fontSize: theme.typography.sizes.lg,
                fontWeight: theme.typography.weights.semibold,
              }}
            >
              Filters
            </Text>
            {activeFilters.length > 0 && (
              <Badge tone="primary">{`${activeFilters.length} active`}</Badge>
            )}
          </View>
          {filterable.map((column) => {
            const filter = column.filter!;
            const value = filterValue(column.id);
            if (filter.type === 'text') {
              return (
                <TextField
                  key={column.id}
                  label={column.header}
                  value={(value as string) ?? ''}
                  onChangeText={(text) => setFilter(column.id, text)}
                  placeholder={filter.placeholder ?? `Contains…`}
                  autoCapitalize="none"
                />
              );
            }
            if (filter.type === 'select') {
              return (
                <Select
                  key={column.id}
                  multiple
                  label={column.header}
                  placeholder="Any"
                  options={filter.options}
                  value={(value as string[]) ?? []}
                  onValueChange={(next) => setFilter(column.id, next)}
                />
              );
            }
            const [min, max] = (value as [number | undefined, number | undefined]) ?? [];
            const parse = (text: string) =>
              text.trim() === '' || isNaN(Number(text)) ? undefined : Number(text);
            const unit = filter.unit ? ` (${filter.unit})` : '';
            return (
              <View key={column.id} style={{ gap: theme.spacing.xs }}>
                <View style={[styles.range, { gap: theme.spacing.sm }]}>
                  <View style={styles.rangeField}>
                    <TextField
                      label={`${column.header} min${unit}`}
                      value={min === undefined ? '' : String(min)}
                      onChangeText={(text) => setFilter(column.id, [parse(text), max])}
                      keyboardType="numeric"
                      placeholder="Min"
                    />
                  </View>
                  <View style={styles.rangeField}>
                    <TextField
                      label={`${column.header} max${unit}`}
                      value={max === undefined ? '' : String(max)}
                      onChangeText={(text) => setFilter(column.id, [min, parse(text)])}
                      keyboardType="numeric"
                      placeholder="Max"
                    />
                  </View>
                </View>
              </View>
            );
          })}
          <View style={[styles.panelFooter, { gap: theme.spacing.sm }]}>
            <Button variant="ghost" size="sm" onPress={() => model.setColumnFilters([])}>
              Clear all
            </Button>
            <Button size="sm" onPress={() => setFiltersOpen(false)}>
              Done
            </Button>
          </View>
        </ScrollView>
      </Popover>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  search: {
    flexGrow: 1,
    flexBasis: 220,
    maxWidth: 420,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 30,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  range: {
    flexDirection: 'row',
  },
  rangeField: {
    flex: 1,
  },
  panelFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});
