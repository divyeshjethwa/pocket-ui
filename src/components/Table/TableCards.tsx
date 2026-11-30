import type { Row, RowData } from '@tanstack/react-table';
import { CaretDown, CaretRight } from 'phosphor-react-native';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../theme';
import { Checkbox } from '../Checkbox';
import { Skeleton } from '../Skeleton';
import type { TableColumn, TableMobileRole, TableProps } from './types';
import { formatValue, readValue, type Features, type TableModel } from './useTableModel';

interface CardsProps<T extends RowData> {
  props: TableProps<T>;
  model: TableModel<T>;
  message: ReactNode | null;
}

function roleOf<T>(column: TableColumn<T>, index: number): TableMobileRole {
  return column.mobile ?? (index === 0 ? 'title' : 'meta');
}

/** The phone layout: each row becomes a card with a title, subtitle, badge and meta lines. */
export function TableCards<T extends RowData>({ props, model, message }: CardsProps<T>) {
  const theme = useTheme();
  const { columns, selectable = false, renderExpanded, onRowPress, loading = false } = props;
  const rows = model.table.getRowModel().rows;

  const byRole = (role: TableMobileRole) => columns.filter((c, i) => roleOf(c, i) === role);
  const titleColumn = byRole('title')[0] ?? columns[0];
  const subtitleColumns = byRole('subtitle');
  const badgeColumns = byRole('badge');
  const metaColumns = byRole('meta');

  const show = (column: TableColumn<T>, row: T, style: object) => {
    const value = readValue(column, row);
    const role = roleOf(column, columns.indexOf(column));
    return column.cell ? (
      column.cell(row, value, { layout: 'card', role })
    ) : (
      <Text style={style}>{formatValue(value)}</Text>
    );
  };

  const text = {
    fontFamily: theme.typography.families.body,
    color: theme.colors.text,
  };

  if (loading) {
    return (
      <View
        aria-busy
        accessibilityLabel={`${props.accessibilityLabel}, loading`}
        style={{ gap: theme.spacing.sm }}
      >
        {Array.from({ length: 4 }, (_, i) => (
          <View
            key={i}
            style={[
              styles.card,
              {
                padding: theme.spacing.lg,
                gap: theme.spacing.sm,
                borderRadius: theme.radii.md,
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Skeleton width="55%" height={16} />
            <Skeleton width="35%" height={12} />
            <Skeleton width="70%" height={12} />
          </View>
        ))}
      </View>
    );
  }

  if (message) return <View>{message}</View>;

  const renderCard = (row: Row<Features, T>) => {
    const original = row.original;
    const expanded = row.getIsExpanded();
    const selected = row.getIsSelected();
    const title = titleColumn ? formatValue(readValue(titleColumn, original)) : '';

    const content = (
      <View style={{ gap: theme.spacing.xs }}>
        <View style={[styles.titleRow, { gap: theme.spacing.sm }]}>
          <View style={styles.flex}>
            {titleColumn &&
              show(titleColumn, original, {
                ...text,
                fontSize: theme.typography.sizes.md,
                fontWeight: theme.typography.weights.semibold,
              })}
          </View>
          {badgeColumns.map((c) => (
            <View key={c.id}>
              {show(c, original, { ...text, fontSize: theme.typography.sizes.sm })}
            </View>
          ))}
          {onRowPress && <CaretRight size={16} weight="bold" color={theme.colors.textMuted} />}
        </View>
        {subtitleColumns.map((c) => (
          <View key={c.id}>
            {show(c, original, {
              ...text,
              color: theme.colors.textMuted,
              fontSize: theme.typography.sizes.sm,
            })}
          </View>
        ))}
        {metaColumns.length > 0 && (
          <View style={[styles.meta, { columnGap: theme.spacing.md, rowGap: theme.spacing.xxs }]}>
            {metaColumns.map((c) => (
              <View key={c.id} style={[styles.metaItem, { gap: theme.spacing.xs }]}>
                <Text
                  style={{
                    ...text,
                    color: theme.colors.textMuted,
                    fontSize: theme.typography.sizes.xs,
                  }}
                >
                  {`${c.header}:`}
                </Text>
                {show(c, original, { ...text, fontSize: theme.typography.sizes.xs })}
              </View>
            ))}
          </View>
        )}
      </View>
    );

    return (
      <View
        key={row.id}
        role="listitem"
        style={[
          styles.card,
          {
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
            borderRadius: theme.radii.md,
            backgroundColor: selected ? theme.colors.primaryTint : theme.colors.surface,
            borderColor: selected ? theme.colors.primary : theme.colors.border,
          },
        ]}
      >
        <View style={[styles.cardRow, { gap: theme.spacing.md }]}>
          {selectable && (
            <Checkbox
              accessibilityLabel={`Select ${title}`}
              checked={selected}
              onCheckedChange={(next) => row.toggleSelected(next)}
            />
          )}
          {onRowPress ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => onRowPress(original)}
              style={({ pressed, focused }: { pressed: boolean; focused?: boolean }) => [
                styles.flex,
                pressed && { opacity: 0.7 },
                Platform.OS === 'web' &&
                  (focused
                    ? {
                        outlineStyle: 'solid',
                        outlineWidth: 2,
                        outlineColor: theme.colors.focusRing,
                        outlineOffset: 4,
                      }
                    : styles.noOutline),
              ]}
            >
              {content}
            </Pressable>
          ) : (
            <View style={styles.flex}>{content}</View>
          )}
        </View>
        {renderExpanded && (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${expanded ? 'Hide' : 'Show'} details for ${title}`}
              aria-expanded={expanded}
              onPress={() => row.toggleExpanded()}
              style={[
                styles.detailsButton,
                { gap: theme.spacing.xs, minHeight: theme.minTouchTarget },
              ]}
            >
              {expanded ? (
                <CaretDown size={14} weight="bold" color={theme.colors.onPrimaryTint} />
              ) : (
                <CaretRight size={14} weight="bold" color={theme.colors.onPrimaryTint} />
              )}
              <Text
                style={{
                  ...text,
                  color: theme.colors.onPrimaryTint,
                  fontSize: theme.typography.sizes.sm,
                  fontWeight: theme.typography.weights.semibold,
                }}
              >
                {expanded ? 'Hide details' : 'Details'}
              </Text>
            </Pressable>
            {expanded && (
              <View
                style={{
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderColor: theme.colors.border,
                  paddingTop: theme.spacing.md,
                }}
              >
                {renderExpanded(original)}
              </View>
            )}
          </>
        )}
      </View>
    );
  };

  return (
    <View
      role="list"
      accessibilityLabel={props.accessibilityLabel}
      style={{ gap: theme.spacing.sm }}
    >
      {rows.map(renderCard)}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  noOutline: {
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
});
